# Shared Expenses – setup (about 15 minutes, one time)

## 1. Google Sheet + script (stores the data)
1. Go to sheets.new and name the sheet **Shared Expenses**.
2. Menu **Extensions → Apps Script**. Delete what's there and paste all of `Code.gs`.
3. On line 7, change `change-this-passcode` to your own passcode. Click **Save**.
4. **Deploy → New deployment →** gear icon **→ Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, allow the permissions (choose your account → Advanced → Go to project → Allow).
5. Copy the **Web app URL** (ends in `/exec`).

Share the Google Sheet with your friend (view only is fine) so you both have a backup copy.

## 2. GitHub Pages (the app)
1. On GitHub, create a new **public** repo, e.g. `shared-expenses`.
2. Upload `index.html` to it.
3. Repo **Settings → Pages →** Source: *Deploy from a branch*, Branch: `main` / root → **Save**.
4. After a minute the app is live at `https://<your-username>.github.io/shared-expenses/`.

## 3. First use (on both phones)
1. Open the link, go to **Settings**, paste the Web app URL and passcode, enter names and currency, then tap **Save & connect**.
2. Safari/Chrome → **Add to Home Screen** so it opens like an app.

## Notes
- The script URL and passcode are never stored in the GitHub code, only on each phone, so the public page is useless without them.
- **Delete** only marks a row as deleted in the sheet. Nothing is lost.
- To fix a mistake: delete the entry and add it again, or edit the row directly in the Google Sheet.
- If you change `Code.gs` later: **Deploy → Manage deployments → Edit → Version: New version**, so the URL stays the same.
