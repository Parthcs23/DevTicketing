# DevTicket

A small ticket tracker built with React and Supabase. Users can sign up, create tickets, search and filter them, update their status, and delete them.

## Run locally

1. Install dependencies from the project root: `npm install`
2. Copy `.env.example` to `.env` in the project root and add your Supabase project URL and anon/publishable key. These are used by the backend only.
3. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.
4. Start the API in one terminal with `npm run dev:server`.
5. Start the client in another terminal with `npm run dev`.

The React/Vite client lives in `client/` and runs at http://localhost:5173. It calls the Express API, which authenticates users and accesses Supabase. Set `VITE_API_URL` to the backend API base URL (for example, `https://your-api.onrender.com/api`) when building the client for deployment. Keep `SUPABASE_URL` and `SUPABASE_ANON_KEY` in the backend environment only. Row level security remains enabled in Supabase.

The root `package.json` manages both folders as npm workspaces. During local development Vite proxies `/api` to `http://localhost:4000`. For Render, deploy `server/` as a Web Service with `npm install` as the build command and `npm start` as the start command; set `SUPABASE_URL` and `SUPABASE_ANON_KEY` there. Build/deploy `client/` as a Static Site with `npm install` and `npm run build`, publish `client/dist`, and set `VITE_API_URL` to `https://<your-backend>.onrender.com/api` for its build.

Client views are split into `App.jsx` and focused components under `client/src/components/`. The Express API is organized into `server/routes/`, `server/middleware/`, and `server/lib/`.

## Roles and access

Run the updated `supabase/schema.sql` in the Supabase SQL Editor. It creates a public `users` profile table linked to Supabase Auth, backfills existing accounts, and syncs new signups. Passwords stay in Supabase Auth. By default, users can only see and change their own tickets. To promote an existing account to admin, run this in the SQL Editor after replacing the email:

```sql
update public.users
set role = 'admin'
where email = 'admin@example.com';
```

Admin roles are assigned in the database by a project owner; the app does not let users grant themselves admin access. Once promoted, use **Admin login** on the sign-in screen to open the separate admin dashboard. Regular accounts use **User login** and only see their own tickets.

If email confirmation is enabled in Supabase, confirm your address before signing in.
