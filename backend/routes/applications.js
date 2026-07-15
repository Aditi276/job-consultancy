// routes/applications.js
// PUBLIC routes - no login required.
// These are used by candidates to submit an application and check its status.
//
// IMPORTANT: none of these routes ever return the consultancy owner's personal
// phone number or email. They only ever return APPLICATION data.

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { customAlphabet } = require("nanoid");
const db = require("../db");

const router = express.Router();

// Generates IDs like "APP-7K3QX9" (no confusing look-alike characters like 0/O, 1/I)
const nanoid = customAlphabet("ABCDEFGHJKMNPQRSTUVWXYZ23456789", 6);

// ---------- File upload setup (Multer) ----------
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    // Prefix with a timestamp so files never overwrite each other
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}.pdf`;
    cb(null, uniqueName);
  },
});

// Only allow PDF files, max size 5MB
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" || path.extname(file.originalname).toLowerCase() === ".pdf";
    if (!isPdf) {
      return cb(new Error("Only PDF files are allowed for the resume."));
    }
    cb(null, true);
  },
});

const ALLOWED_STATUSES = ["Submitted", "Under Review", "Shortlisted", "Selected", "Not Selected"];

// ---------- POST /api/applications - submit a new application ----------
router.post("/", (req, res) => {
  upload.single("resume")(req, res, (err) => {
    if (err) {
      // Multer errors (wrong file type, too large, etc.) land here
      return res.status(400).json({ error: err.message });
    }

    const { fullName, email, phone, position, qualification, coverMessage } = req.body;

    // Basic validation
    if (!fullName || !email || !phone || !position || !qualification) {
      return res.status(400).json({ error: "Please fill in all required fields." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Please attach your resume as a PDF file." });
    }

    // Generate a unique tracking ID, retrying in the rare case of a collision
    let trackingId;
    do {
      trackingId = `APP-${nanoid()}`;
    } while (db.prepare("SELECT id FROM applications WHERE id = ?").get(trackingId));

    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO applications
        (id, fullName, email, phone, position, qualification, coverMessage,
         resumeFileName, resumeOriginalName, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      trackingId,
      fullName,
      email,
      phone,
      position,
      qualification,
      coverMessage || "",
      req.file.filename,
      req.file.originalname,
      "Submitted",
      now,
      now
    );

    res.status(201).json({
      message: "Application submitted successfully!",
      trackingId,
    });
  });
});

// ---------- GET /api/applications/track - check status ----------
// Candidate provides EITHER trackingId OR email as a query parameter.
// Example: /api/applications/track?trackingId=APP-7K3QX9
// Example: /api/applications/track?email=jane@example.com
router.get("/track", (req, res) => {
  const { trackingId, email } = req.query;

  if (!trackingId && !email) {
    return res.status(400).json({ error: "Please provide your Application ID or email." });
  }

  let results;
  if (trackingId) {
    const app = db.prepare("SELECT * FROM applications WHERE id = ?").get(trackingId.trim());
    results = app ? [app] : [];
  } else {
    results = db
      .prepare("SELECT * FROM applications WHERE email = ? ORDER BY createdAt DESC")
      .all(email.trim());
  }

  if (results.length === 0) {
    return res.status(404).json({ error: "No application found. Please check your Application ID or email." });
  }

  // Only return safe, candidate-facing fields.
  // We deliberately do NOT return resumeFileName (internal storage detail)
  // or any consultancy contact information.
  const safeResults = results.map((app) => ({
    trackingId: app.id,
    fullName: app.fullName,
    position: app.position,
    status: app.status,
    submittedOn: app.createdAt,
    lastUpdated: app.updatedAt,
  }));

  res.json({ applications: safeResults, statusStages: ALLOWED_STATUSES });
});

module.exports = router;
