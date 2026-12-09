// Vercel serverless function for the temporary Weekly Tasks page.
//
//   GET  /api/tasks  -> { data, codeRequired }
//   POST /api/tasks  -> applies one change, returns { data }
//
// Storage: a single JSON file in a GitHub repository (no database).
// Every change is one commit, so the history doubles as an audit log.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   GITHUB_TOKEN   fine-grained token, "Contents: Read and write" on the repo below
//   GITHUB_REPO    owner/name, e.g. PBL4-G21/guide-page
//   GITHUB_BRANCH  optional, default "main"
//   DATA_PATH      optional, path of the JSON inside the repo, default "data/weekly-tasks.json"
//   TEAM_CODE      optional; when set, edits require this code (asked once in the page)

const seed = require("../data/weekly-tasks.json");

const env = (key, fallback) => process.env[key] || fallback;
const MAX_TEXT = 200;
const JIRA_RE = /^(PBLG2-\d{1,4}|NEW-\d{1,3})$/;

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

async function github(path, options = {}) {
  return fetch("https://api.github.com" + path, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "weekly-tasks-page",
      ...(options.headers || {}),
    },
  });
}

function contentsPath() {
  const file = env("DATA_PATH", "data/weekly-tasks.json").split("/").map(encodeURIComponent).join("/");
  return `/repos/${env("GITHUB_REPO")}/contents/${file}`;
}

async function load() {
  const r = await github(`${contentsPath()}?ref=${encodeURIComponent(env("GITHUB_BRANCH", "main"))}`);
  if (r.status === 404) return { data: JSON.parse(JSON.stringify(seed)), sha: null };
  if (!r.ok) throw httpError(502, `GitHub read failed (${r.status})`);
  const file = await r.json();
  return { data: JSON.parse(Buffer.from(file.content, "base64").toString("utf8")), sha: file.sha };
}

// Returns false when someone else saved first (sha conflict), so the caller can retry.
async function save(data, sha, message) {
  const body = {
    message,
    branch: env("GITHUB_BRANCH", "main"),
    content: Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8").toString("base64"),
  };
  if (sha) body.sha = sha;
  const r = await github(contentsPath(), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (r.status === 409 || r.status === 422) return false;
  if (!r.ok) throw httpError(502, `GitHub write failed (${r.status})`);
  return true;
}

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, MAX_TEXT);
}

// Same rules as applyChange() in weekly-tasks.html.
function applyChange(data, change) {
  const week = data.weeks.find((w) => w.id === change.week);
  if (!week) throw httpError(400, "Unknown week");
  let list;
  if (change.member === "_goals") {
    list = week.goals;
  } else {
    if (!data.members.some((m) => m.id === change.member)) throw httpError(400, "Unknown member");
    list = week.tasks[change.member] = week.tasks[change.member] || [];
  }
  const item = list.find((i) => i.id === change.id);

  switch (change.type) {
    case "toggle":
      if (!item) throw httpError(404, "Item not found");
      item.done = !!change.done;
      item.doneAt = item.done ? new Date().toISOString() : null;
      break;
    case "add": {
      const text = cleanText(change.text);
      if (!text) throw httpError(400, "Empty task");
      const jira = cleanText(change.jira).toUpperCase();
      if (list.some((i) => i.id === change.id)) break; // already added (retry)
      list.push({
        id: /^[a-z0-9-]{4,40}$/.test(change.id || "") ? change.id : `${week.id}-${Date.now().toString(36)}`,
        text,
        jira: JIRA_RE.test(jira) ? jira : "",
        done: false,
        addedBy: cleanText(change.by).slice(0, 60),
      });
      break;
    }
    case "edit":
      if (!item) throw httpError(404, "Item not found");
      if (!cleanText(change.text)) throw httpError(400, "Empty task");
      item.text = cleanText(change.text);
      break;
    case "delete":
      if (item) list.splice(list.indexOf(item), 1);
      break;
    default:
      throw httpError(400, "Unknown change type");
  }
  data.updated = new Date().toISOString();
  return data;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!process.env.GITHUB_TOKEN || !process.env.GITHUB_REPO) {
    return res.status(503).json({ error: "Shared storage is not configured" });
  }
  try {
    if (req.method === "GET") {
      const { data } = await load();
      return res.status(200).json({ data, codeRequired: !!process.env.TEAM_CODE });
    }
    if (req.method === "POST") {
      if (process.env.TEAM_CODE && req.headers["x-team-code"] !== process.env.TEAM_CODE) {
        return res.status(401).json({ error: "Wrong or missing team code" });
      }
      const change = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      for (let attempt = 0; attempt < 4; attempt++) {
        const { data, sha } = await load();
        applyChange(data, change);
        const who = cleanText(change.by) || "someone";
        if (await save(data, sha, `weekly tasks: ${change.type} ${change.week}/${change.member} by ${who}`)) {
          return res.status(200).json({ data });
        }
      }
      return res.status(409).json({ error: "Several people saved at once. Please try again." });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.message || "Server error" });
  }
};

module.exports.applyChange = applyChange;
