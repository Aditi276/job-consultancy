// src/api.js
// Small helper functions for talking to our backend API.
// In production the frontend and backend are served from the SAME origin
// (Express serves the built frontend), so plain relative paths like
// "/api/applications" work with no extra configuration.

const BASE = "/api";

function getAdminToken() {
  return localStorage.getItem("adminToken");
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

// ---------- Candidate-facing API calls ----------

export async function submitApplication(formData) {
  const res = await fetch(`${BASE}/applications`, {
    method: "POST",
    body: formData, // FormData - includes the resume file, so no Content-Type header here
  });
  return handleResponse(res);
}

export async function trackApplication({ trackingId, email }) {
  const params = new URLSearchParams();
  if (trackingId) params.set("trackingId", trackingId);
  if (email) params.set("email", email);

  const res = await fetch(`${BASE}/applications/track?${params.toString()}`);
  return handleResponse(res);
}

// ---------- Admin API calls ----------

export async function adminLogin(username, password) {
  const res = await fetch(`${BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return handleResponse(res);
}

export async function adminFetchApplications({ search = "", status = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status) params.set("status", status);

  const res = await fetch(`${BASE}/admin/applications?${params.toString()}`, {
    headers: { Authorization: `Bearer ${getAdminToken()}` },
  });
  return handleResponse(res);
}

export async function adminFetchApplicationDetail(trackingId) {
  const res = await fetch(`${BASE}/admin/applications/${trackingId}`, {
    headers: { Authorization: `Bearer ${getAdminToken()}` },
  });
  return handleResponse(res);
}

export async function adminUpdateStatus(trackingId, status) {
  const res = await fetch(`${BASE}/admin/applications/${trackingId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getAdminToken()}`,
    },
    body: JSON.stringify({ status }),
  });
  return handleResponse(res);
}

export function adminResumeUrl(trackingId) {
  // Used directly as a download link's href. The browser will need the
  // token too, so AdminDashboard fetches the file with fetch() + a blob
  // instead of a plain <a href>; see the "Download resume" handler there.
  return `${BASE}/admin/applications/${trackingId}/resume`;
}
