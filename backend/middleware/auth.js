// middleware/auth.js
// This middleware protects admin-only routes.
// It checks for a valid JWT (JSON Web Token) in the Authorization header.
// If the token is missing or invalid, the request is rejected with 401 Unauthorized.

const jwt = require("jsonwebtoken");

function requireAdminAuth(req, res, next) {
  const authHeader = req.headers["authorization"]; // expected format: "Bearer <token>"

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No login token provided. Please log in." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded; // attach admin info (id, username) to the request
    next(); // token is valid - continue to the actual route
  } catch (err) {
    return res.status(401).json({ error: "Your session has expired. Please log in again." });
  }
}

module.exports = requireAdminAuth;
