import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  adminFetchApplications,
  adminFetchApplicationDetail,
  adminUpdateStatus,
  adminResumeUrl,
} from "../api";
import "./AdminDashboard.css";

const STATUSES = ["Submitted", "Under Review", "Shortlisted", "Selected", "Not Selected"];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [detailError, setDetailError] = useState("");

  const username = localStorage.getItem("adminUsername");

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminFetchApplications({ search, status: statusFilter });
      setApplications(data.applications);
    } catch (err) {
      if (err.message.includes("session") || err.message.includes("login token")) {
        navigate("/admin/login");
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login");
      return;
    }
    loadApplications();
  }, [loadApplications, navigate]);

  async function openDetail(trackingId) {
    setSelectedId(trackingId);
    setDetail(null);
    setDetailError("");
    try {
      const data = await adminFetchApplicationDetail(trackingId);
      setDetail(data);
    } catch (err) {
      setDetailError(err.message);
    }
  }

  async function handleStatusChange(newStatus) {
    if (!detail) return;
    setUpdating(true);
    try {
      await adminUpdateStatus(detail.trackingId, newStatus);
      setDetail((prev) => ({ ...prev, status: newStatus }));
      // Reflect the change in the list too, without a full reload
      setApplications((prev) =>
        prev.map((app) => (app.trackingId === detail.trackingId ? { ...app, status: newStatus } : app))
      );
    } catch (err) {
      setDetailError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function downloadResume() {
    try {
      const res = await fetch(adminResumeUrl(detail.trackingId), {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` },
      });
      if (!res.ok) throw new Error("Could not download resume.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = detail.resumeOriginalName || "resume.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDetailError(err.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUsername");
    navigate("/admin/login");
  }

  return (
    <div className="page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Applications</h1>
            <p>Signed in as {username}</p>
          </div>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Log Out
          </button>
        </div>

        <div className="filters">
          <input
            type="text"
            placeholder="Search by name or position..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="card table-card">
          {loading ? (
            <p className="empty-state">Loading applications...</p>
          ) : applications.length === 0 ? (
            <p className="empty-state">No applications found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Position</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.trackingId} onClick={() => openDetail(app.trackingId)}>
                    <td>{app.fullName}</td>
                    <td>{app.position}</td>
                    <td>{new Date(app.submittedOn).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge status-${app.status.replace(/\s/g, "-")}`}>{app.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedId && (
        <div className="modal-backdrop" onClick={() => setSelectedId(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            {!detail ? (
              <p>{detailError || "Loading..."}</p>
            ) : (
              <>
                <div className="modal-header">
                  <div>
                    <div className="result-id">{detail.trackingId}</div>
                    <h2>{detail.fullName}</h2>
                  </div>
                  <button className="btn-close" onClick={() => setSelectedId(null)} aria-label="Close">
                    ×
                  </button>
                </div>

                {detailError && <div className="error-banner">{detailError}</div>}

                <dl className="detail-grid">
                  <dt>Position</dt>
                  <dd>{detail.position}</dd>
                  <dt>Email</dt>
                  <dd>{detail.email}</dd>
                  <dt>Phone</dt>
                  <dd>{detail.phone}</dd>
                  <dt>Qualification / Experience</dt>
                  <dd>{detail.qualification}</dd>
                  {detail.coverMessage && (
                    <>
                      <dt>Cover Message</dt>
                      <dd>{detail.coverMessage}</dd>
                    </>
                  )}
                  <dt>Submitted</dt>
                  <dd>{new Date(detail.submittedOn).toLocaleString()}</dd>
                </dl>

                <div className="modal-actions">
                  <button className="btn btn-ghost" onClick={downloadResume}>
                    Download Resume (PDF)
                  </button>

                  <div className="field status-field">
                    <label htmlFor="statusSelect">Update Status</label>
                    <select
                      id="statusSelect"
                      value={detail.status}
                      disabled={updating}
                      onChange={(e) => handleStatusChange(e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
