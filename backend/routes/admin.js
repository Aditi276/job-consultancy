// routes/admin.js
// Admin routes. The login route is public (that's how an admin logs in),
// but every other route in this file is protected and requires a valid JWT.

const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const requireAdminAuth = require("../middleware/auth");

const router = express.Router();

const ALLOWED_STATUSES = ["Submitted", "Under Review", "Shortlisted", "Selected", "Not Selected"];

// ---------- POST /api/admin/login ----------
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const admin = db.prepare("SELECT * FROM admins WHERE username = ?").get(username);
  if (!admin) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const passwordMatches = await bcrypt.compare(password, admin.passwordHash);
  if (!passwordMatches) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  // Create a JWT that expires in 8 hours
  const token = jwt.sign({ id: admin.id, username: admin.username }, process.env.JWT_SECRET, {
    expiresIn: "8h",
  });

  res.json({ token, username: admin.username });
});

// ---- Everything below this line requires a valid admin login ----
router.use(requireAdminAuth);

// ---------- GET /api/admin/applications ----------
// Supports optional search/filter query params: ?search=&status=
router.get("/applications", (req, res) => {
  const { search, status } = req.query;

  let query = "SELECT * FROM applications WHERE 1=1";
  const params = [];

  if (status && ALLOWED_STATUSES.includes(status)) {
    query += " AND status = ?";
    params.push(status);
  }

  if (search) {
    query += " AND (fullName LIKE ? OR position LIKE ?)";
    const term = `%${search}%`;
    params.push(term, term);
  }

  query += " ORDER BY createdAt DESC";

  const applications = db.prepare(query).all(...params);

  // Return list view fields (no need to send the full cover message here)
  const list = applications.map((app) => ({
    trackingId: app.id,
    fullName: app.fullName,
    email: app.email,
    position: app.position,
    status: app.status,
    submittedOn: app.createdAt,
  }));

  res.json({ applications: list });
});

// ---------- GET /api/admin/applications/:id ----------
router.get("/applications/:id", (req, res) => {
  const app = db.prepare("SELECT * FROM applications WHERE id = ?").get(req.params.id);
  if (!app) return res.status(404).json({ error: "Application not found." });

  res.json({
    trackingId: app.id,
    fullName: app.fullName,
    email: app.email,
    phone: app.phone,
    position: app.position,
    qualification: app.qualification,
    coverMessage: app.coverMessage,
    resumeOriginalName: app.resumeOriginalName,
    status: app.status,
    submittedOn: app.createdAt,
    lastUpdated: app.updatedAt,
  });
});

// ---------- PUT /api/admin/applications/:id/status ----------
router.put("/applications/:id/status", (req, res) => {
  const { status } = req.body;

  if (!ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status value." });
  }

  const app = db.prepare("SELECT * FROM applications WHERE id = ?").get(req.params.id);
  if (!app) return res.status(404).json({ error: "Application not found." });

  db.prepare("UPDATE applications SET status = ?, updatedAt = ? WHERE id = ?").run(
    status,
    new Date().toISOString(),
    req.params.id
  );

  res.json({ message: "Status updated successfully.", trackingId: req.params.id, status });
});

// ---------- GET /api/admin/applications/:id/resume ----------
// Streams the resume PDF file back so the admin can view/download it.
router.get("/applications/:id/resume", (req, res) => {
  const app = db.prepare("SELECT * FROM applications WHERE id = ?").get(req.params.id);
  if (!app) return res.status(404).json({ error: "Application not found." });

  const filePath = path.join(__dirname, "..", "uploads", app.resumeFileName);
  res.download(filePath, app.resumeOriginalName || "resume.pdf");
});

module.exports = router;
