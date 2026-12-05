# DevTicket

A small ticket tracker built with React and Supabase. Users can sign up, create tickets, search and filter them, update their status, and delete them.

## Run locally

1. Install dependencies from the project root: `npm install`
2. Copy `.env.example` to `.env` in the project root and add your Supabase project URL and publishable key.
3. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.
4. Start the client from the project root: `npm run dev`

The React/Vite client lives in `client/` and runs at http://localhost:5173. It talks directly to Supabase; row level security limits regular users to their own tickets and allows admins to manage the workspace queue. Build the client with `npm run build`.

The root `package.json` manages both folders as npm workspaces. The optional Express API in `server/` can be run separately with `npm run dev:server`.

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
