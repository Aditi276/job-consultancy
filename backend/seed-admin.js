// seed-admin.js
// Run this ONCE to create the first admin account, using the username/password
// you set in your .env file:
//
//   npm run seed-admin
//
// You can run it again later with different .env values to add another admin,
// or to reset the password (it will update the existing user's password).

require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./db");

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    console.error("Please set ADMIN_USERNAME and ADMIN_PASSWORD in your .env file first.");
    process.exit(1);
  }

  // Hash the password before storing it - we NEVER store plain text passwords
  const passwordHash = await bcrypt.hash(password, 10);

  const existing = db.prepare("SELECT * FROM admins WHERE username = ?").get(username);

  if (existing) {
    db.prepare("UPDATE admins SET passwordHash = ? WHERE username = ?").run(passwordHash, username);
    console.log(`Admin "${username}" already existed - password updated.`);
  } else {
    db.prepare("INSERT INTO admins (username, passwordHash) VALUES (?, ?)").run(username, passwordHash);
    console.log(`Admin "${username}" created successfully.`);
  }

  process.exit(0);
}

seedAdmin();
