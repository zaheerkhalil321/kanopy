# Kanopy Projects

A private app for searching US government contracts and grants. Data comes from the public [USAspending API](https://api.usaspending.gov), called from the server. No API key or database is needed.

## Set up

Needs Node 22.18 or newer.

```bash
npm install
npm run add-user
npm run dev
```

Then open http://localhost:3000. `add-user` creates `.env.local` if it is missing.

## Manage the team

Everyone who can sign in is listed in `TEAM_USERS` in `.env.local`, as `email=hash,email=hash`. If it is empty, nobody can sign in. **Restart the app after any change**, because Next.js reads the file only when it starts.

- **Add someone or change a password:** `npm run add-user`
- **Let someone choose their own password privately:** they run `npm run add-user -- --print` and send you the line it prints. Add it to `TEAM_USERS`, with a comma between entries.
- **Remove someone:** delete their `email=hash` entry. After the restart, their old session stops working on its next request.

Changing a password does not end that person's current sessions, which last up to 8 hours without use. To sign everyone out, change `AUTH_SECRET`.

Never commit `.env.local`. Git already ignores it.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Run while developing |
| `npm run build`, then `npm start` | Run the production version |
| `npm test` | Run the tests |
| `npm run typecheck`, `npm run lint` | Check the code |

## Before putting this on the internet

Add a limit on login attempts, and serve it over HTTPS.
