# Guide page (PBL4 G2-1)

Static site for the professor (`index.html`) plus a temporary shared checklist
(`weekly-tasks.html`). Deploy this folder as its own Vercel project.

## Weekly Tasks: how saving works

There is no database. The checklist is one JSON file, `data/weekly-tasks.json`,
kept in this GitHub repository. The function `api/tasks.js` reads it and writes
every change back as a commit (the commit history shows who changed what).
`vercel.json` skips a new deployment when only that JSON file changed.

When opened on your own computer (localhost) without the setup below, the page
runs in test mode and saves only in that browser. On the live site it never
does this: if the shared list cannot be reached, the page shows "Not connected"
and does not accept changes.

## Deploy

1. Put the contents of this folder at the root of a GitHub repository,
   e.g. `PBL4-G21/guide_page`, and push.
2. Create a fine-grained GitHub token: GitHub → Settings → Developer settings →
   Fine-grained tokens. Repository access: only that repository.
   Permissions: **Contents: Read and write**. Copy the token.
3. On vercel.com: **Add New → Project**, import the repository (no build settings needed).
4. In the Vercel project: **Settings → Environment Variables**, add:
   - `GITHUB_TOKEN` = the token from step 2
   - `GITHUB_REPO` = `PBL4-G21/guide_page` (owner/name)
   - `GITHUB_BRANCH` = `main` (only if your branch has another name)
   - `TEAM_CODE` = optional short code; the page asks for it once before the first edit
5. Redeploy (Deployments → ⋯ → Redeploy) so the variables take effect.
6. Open `https://<project>.vercel.app/weekly-tasks` and tick an item. A commit
   "weekly tasks: toggle …" should appear in the repository.

If the repository is not at the folder root, set `DATA_PATH` to the JSON's path
inside the repository (e.g. `Guide-Page/data/weekly-tasks.json`) and set the
Vercel project's Root Directory to that folder.

## Removing the page later

Delete `weekly-tasks.html`, `api/`, `data/`, `vercel.json`, the "Weekly Tasks"
link in `index.html`, and the GitHub token.
