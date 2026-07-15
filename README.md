# Meridian Careers — Job Consultancy Website

A simple job consultancy website where candidates can apply for jobs and track
their application status online, and admins can review applications and update
statuses from a private dashboard.

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express
- **Database:** SQLite (a single file — no external database service to set up)
- **Auth:** JWT for the admin panel, passwords hashed with bcrypt
- **Deployment:** ONE combined app (Express serves the built React app), so it
  deploys as a single service on a single free host (Render, Railway, etc.)

The consultancy owner's personal phone/email is **never** shown anywhere on the
site. The site only ever shows an application's status. If a candidate is
selected, the consultancy contacts them directly and manually, outside the site.

---

## Project structure

```
job-consultancy/
├── backend/          # Express API + serves the built frontend in production
│   ├── routes/
│   │   ├── applications.js   # public: submit + track application
│   │   └── admin.js          # admin: login, list, view, update status
│   ├── middleware/auth.js    # JWT auth check for admin routes
│   ├── db.js                 # SQLite setup
│   ├── seed-admin.js         # one-time script to create the admin login
│   ├── server.js             # entry point — API + static frontend
│   └── .env.example
└── frontend/         # React (Vite) app
    └── src/
        ├── pages/     # Home, Apply, Track, AdminLogin, AdminDashboard
        └── components/
```

---

## 1. Run it locally

You need [Node.js](https://nodejs.org) (v18 or newer) installed.

### Step 1 — Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set your own values:

```
PORT=5000
JWT_SECRET=some-long-random-string
ADMIN_USERNAME=admin
ADMIN_PASSWORD=choose-a-strong-password
```

Create the admin account (run this once):

```bash
npm run seed-admin
```

This reads `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`, hashes the password
with bcrypt, and stores the admin login in the database. You can run it again
later (with different `.env` values) to reset the password or add another admin.

Start the backend:

```bash
npm run dev
```

The API now runs at `http://localhost:5000`.

### Step 2 — Frontend setup (in a new terminal)

```bash
cd frontend
npm install
npm run dev
```

The frontend now runs at `http://localhost:5173` and automatically forwards
`/api/...` requests to the backend on port 5000 (see `vite.config.js`).

Visit `http://localhost:5173` to use the site, and
`http://localhost:5173/admin` to log in to the admin dashboard.

---

## 2. Build and run as ONE combined app (how it deploys)

In production there is no separate frontend server — Express serves the built
React files directly, so the whole website is one app on one URL.

### Step 1 — Build the frontend

```bash
cd frontend
npm install
npm run build
```

This creates a `frontend/dist` folder with the production-ready static files.

### Step 2 — Start the backend (it now serves the frontend too)

```bash
cd backend
npm install
npm run seed-admin   # first time only, after setting .env
npm start
```

Visit `http://localhost:5000` — this single server now serves the whole
website (candidate pages, admin dashboard, and the API) from one URL.

---

## 3. Deploy for free (Render, one service)

1. Push this project to a GitHub repository (keep the `backend` and `frontend`
   folders as they are).
2. Go to [render.com](https://render.com) and create a **New Web Service**,
   connecting it to your GitHub repo.
3. Configure the service:
   - **Build Command:**
     ```
     cd frontend && npm install && npm run build && cd ../backend && npm install
     ```
   - **Start Command:**
     ```
     cd backend && npm start
     ```
4. Add these Environment Variables in Render's dashboard (same as your local
   `.env`, but never commit `.env` to GitHub):
   - `JWT_SECRET` — a long random string
   - `ADMIN_USERNAME` — your chosen admin username
   - `ADMIN_PASSWORD` — your chosen admin password
   - Render sets `PORT` automatically — you don't need to set it.
5. Deploy. Render will build the frontend, install the backend, and start the
   single combined server.
6. **Create the admin account on the live server**, once, using Render's
   "Shell" tab for your service:
   ```
   cd backend && npm run seed-admin
   ```
7. That's it — one URL serves the whole site: the home page, the application
   form, the tracking page, and `/admin` for staff.

> **Note on the database file:** SQLite stores data in a file
> (`backend/data/consultancy.db`). On most free hosting tiers, disk storage is
> **not permanent** across deploys/restarts — good for demos and small use,
> but for a permanent production database consider switching to MongoDB Atlas
> (free tier) or a hosted Postgres/SQLite volume later. The `db.js` file is
> the only place you'd need to change for that.

Railway works the same way — create one service from the repo, set the same
build/start commands and environment variables.

---

## 4. Security notes

- Admin passwords are hashed with bcrypt — never stored or logged in plain text.
- Admin routes require a valid JWT (checked in `middleware/auth.js`); tokens
  expire after 8 hours.
- Resume uploads are restricted to PDF files, max 5MB (enforced in
  `routes/applications.js`).
- All secrets (JWT secret, admin credentials) live in `.env`, which is listed
  in `.gitignore` and should never be committed to GitHub.
- The consultancy owner's personal contact details are never stored in the
  database or returned by any API route — the site only ever exposes
  application status information.

---

## 5. Default status flow

```
Submitted → Under Review → Shortlisted → Selected
                                      ↘ Not Selected
```

Admins change an application's status from a dropdown on the dashboard;
candidates see it reflected instantly on the Track Application page.
