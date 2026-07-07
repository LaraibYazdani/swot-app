# Team SWOT board

Live, collaborative SWOT board. Open it on a projector, share the link or QR code,
and your team adds strengths/weaknesses/opportunities/threats from their own
phones or laptops — everything syncs automatically every 2 seconds.

## Deploy to Railway

**Option A — GitHub (recommended)**
1. Push this folder to a new GitHub repo.
2. In Railway: **New Project → Deploy from GitHub repo** → select the repo.
3. Railway auto-detects Node.js from `package.json` and runs `npm install && npm start`.
4. Once deployed, open **Settings → Networking → Generate Domain** to get a public URL
   (something like `your-app.up.railway.app`).
5. Open that URL — the page's own QR code will automatically encode it.

**Option B — Railway CLI**
```bash
npm install -g @railway/cli
railway login
cd swot-railway
railway init
railway up
railway domain   # generates a public URL if you don't have one yet
```

No environment variables are required — the server reads `PORT` automatically,
which Railway sets for you.

## How data is stored

The board is stored in a single `data.json` file on the server (see `.gitignore` —
don't commit your own local test data). This is fine for a live workshop, but two
things to know:

- **Redeploys wipe it.** Railway's filesystem is ephemeral across deploys, so a new
  deploy resets the board to empty. If you want the board to survive redeploys,
  attach a [Railway Volume](https://docs.railway.com/reference/volumes) mounted at
  the project folder, or swap `data.json` for a small database (Railway offers a
  one-click Postgres/Redis add-on if you want that later).
- **No auth.** Anyone with the link or QR code can add or delete items. Fine for an
  internal workshop; don't use it for anything sensitive without adding a
  password gate in front of it.

## Local development

```bash
npm install
npm start
```

Then open http://localhost:3000
