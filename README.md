# PG Manager web app (Next.js)

Round 1: theme (light, dark, follow system), login and signup, app layout, owner dashboard, tenant home, account page.

## Run it

1. Start your backend first (`npm run dev` in the backend folder, port 4000).
2. In this folder:
   ```
   npm install
   cp .env.local.example .env.local
   npm run dev
   ```
3. Open http://localhost:3000 and log in with an owner or tenant account.

If your backend is not on port 4000, change `BACKEND_URL` in `.env.local` and restart.

## How it works

- The login token is kept in an httpOnly cookie. Browser JavaScript never sees it.
- The browser only talks to this site. `/api/auth/*` handles login, signup and logout. `/api/backend/*` passes other calls to your backend and adds the token. So you do not need CORS settings.
- Pages that show data (dashboard, account) are server components: they read from the backend on the server.

## Theme

- `src/app/globals.css` holds every colour once, for light and dark. Change a value there and the whole app follows.
- Light, Dark and System buttons (`ThemeToggle`) are in the sidebar, on the login page, and on the Account page. System follows the device, including when it switches at night. The choice is remembered by the browser.
- Use the colour names in new code: `bg-surface`, `bg-canvas`, `text-ink`, `text-muted`, `border-line`, `bg-brand`, `text-bad`, and so on. Do not write fixed colours like `bg-white`, or the page will break in dark mode.

## Files

- `src/lib/server/` : talking to the backend from the server (cookie, fetch, current user)
- `src/lib/api.ts` : the same from browser code
- `src/components/` : theme, UI pieces, forms, the app shell
- `src/app/(auth)/` : login, signup. `src/app/(app)/` : pages that need a login

## Hosting later

Set `BACKEND_URL` to your hosted backend address. Keep the site and backend on HTTPS. The cookie is automatically marked secure in production.
