# Guide page – setup checklist (PBL4 G2-1)

Tick each box as you go. Details for every step are in `README.md`.

## 1. GitHub repository
- [ ] `cd ~/dev/PBL4_Projector/Guide_Page`
- [ ] `git init -b main`
- [ ] `git add . && git commit -m "Guide page and weekly tasks"`
- [ ] `git push -u origin main` (remote: PBL4-G21/guide_page)
- [ ] Note: the repository is public, so the checklist JSON (names and tasks) is publicly readable
- [ ] Repository has `index.html`, `weekly-tasks.html`, `api/`, `data/` and `vercel.json` at the top level

## 2. GitHub access token
- [ ] GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
- [ ] Repository access: **Only select repositories** → `guide_page`
- [ ] Permissions: **Contents → Read and write**
- [ ] Expiration after **7 Jan 2027**
- [ ] Token copied (do not commit or share it)

## 3. Vercel project
- [ ] Log in to vercel.com with GitHub
- [ ] **Add New → Project** → import `guide_page`
- [ ] Framework Preset: **Other**, build settings empty → **Deploy**
- [ ] Settings → Environment Variables:
  - [ ] `GITHUB_TOKEN` = the token
  - [ ] `GITHUB_REPO` = `PBL4-G21/guide_page`
  - [ ] `TEAM_CODE` = short code (optional)
- [ ] Deployments → ⋯ → **Redeploy**

## 4. Check
- [ ] `https://<project>.vercel.app` opens the guide page
- [ ] All Resources and Wiki links open the right pages
- [ ] `/weekly-tasks` shows **"Shared · saved …"** in the top bar (not "Not connected")
- [ ] Tick one item → a commit "weekly tasks: toggle …" appears in the repository
- [ ] Untick it again
- [ ] Open the page on a phone: layout fits, ticking works

## 5. Share
- [ ] Send the `.vercel.app` link to the group (and the team code, if set)
- [ ] Add the link to the Confluence home page

## 6. Keep up to date (until 7 Jan 2027)
- [ ] Update "Last updated" in the footer of `index.html` after each change
- [ ] Replace the `TODO` links when ready (search `index.html` for `TODO`):
  - [ ] Doxygen documentation (due 4 Jan)
  - [ ] Source code repository
  - [ ] Final release (due 6 Jan)
- [ ] Update statuses in the Deliverables table
- [ ] Add each new week's tasks if needed

## 7. After the project
- [ ] Delete `weekly-tasks.html`, `api/`, `data/`, `vercel.json` and the Weekly Tasks links in `index.html`
- [ ] Delete the GitHub token
- [ ] Remove `GITHUB_TOKEN` from Vercel
