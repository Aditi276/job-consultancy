// server.js
// This is the single entry point for the WHOLE app (backend API + frontend).
//
// In production it does two jobs at once:
//   1. Serves the JSON API under /api/...
//   2. Serves the built React frontend (the "frontend/dist" folder) for
//      every other route, so the whole site is ONE server, ONE deployment.

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const applicationsRoutes = require("./routes/applications");
const adminRoutes = require("./routes/admin");

const app = express();

// ---------- Basic middleware ----------
app.use(cors());
app.use(express.json());

// ---------- API routes ----------
app.use("/api/applications", applicationsRoutes);
app.use("/api/admin", adminRoutes);

// Simple health check - useful for confirming the server deployed correctly
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// ---------- Serve the built React frontend ----------
// After running "npm run build" inside /frontend, Vite outputs static files
// into /frontend/dist. Express serves those files here, so the API and the
// website live on the exact same server and URL.
const frontendDistPath = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(frontendDistPath));

// Any route that isn't an /api/... route should return the React app,
// so client-side routing (React Router) works on page refresh too.
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(frontendDistPath, "index.html"));
});

// ---------- Start the server ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
