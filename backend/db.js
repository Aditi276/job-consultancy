// db.js
// This file sets up our SQLite database and creates the tables we need
// (if they don't already exist). SQLite stores everything in a single
// file on disk, so there is NO separate database server to install or pay for.

const path = require("path");
const Database = require("better-sqlite3");

// The database file will be created at backend/data/consultancy.db
const dbPath = path.join(__dirname, "data", "consultancy.db");
const db = new Database(dbPath);

// Good practice for SQLite: enables foreign key checks
db.pragma("foreign_keys = ON");

// ---- Create the "applications" table ----
// Stores every job application submitted by candidates.
db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,            -- unique Application ID / Tracking Number (e.g. "APP-8X2K9Q")
    fullName TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    position TEXT NOT NULL,
    qualification TEXT NOT NULL,
    coverMessage TEXT,
    resumeFileName TEXT NOT NULL,   -- name of the stored resume file on disk
    resumeOriginalName TEXT,        -- original file name the candidate uploaded
    status TEXT NOT NULL DEFAULT 'Submitted',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  )
`);

// ---- Create the "admins" table ----
// Stores admin login credentials. Passwords are ALWAYS stored hashed (bcrypt),
// never in plain text.
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL
  )
`);

module.exports = db;
