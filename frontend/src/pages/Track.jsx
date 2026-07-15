import { useState } from "react";
import { trackApplication } from "../api";
import StatusTimeline from "../components/StatusTimeline";
import "./Track.css";

export default function Track() {
  const [mode, setMode] = useState("trackingId"); // "trackingId" | "email"
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [applications, setApplications] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setApplications(null);

    if (!value.trim()) {
      setError(`Please enter your ${mode === "trackingId" ? "Application ID" : "email"}.`);
      return;
    }

    setLoading(true);
    try {
      const data = await trackApplication({ [mode]: value.trim() });
      setApplications(data.applications);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="container narrow">
        <h1>Track your application</h1>
        <p>Enter your Application ID or the email you applied with.</p>

        <form className="card" onSubmit={handleSubmit}>
          {error && <div className="error-banner">{error}</div>}

          <div className="toggle-group">
            <button
              type="button"
              className={`toggle-btn ${mode === "trackingId" ? "active" : ""}`}
              onClick={() => {
                setMode("trackingId");
                setValue("");
              }}
            >
              By Application ID
            </button>
            <button
              type="button"
              className={`toggle-btn ${mode === "email" ? "active" : ""}`}
              onClick={() => {
                setMode("email");
                setValue("");
              }}
            >
              By Email
            </button>
          </div>

          <div className="field">
            <label htmlFor="trackValue">{mode === "trackingId" ? "Application ID" : "Email Address"}</label>
            <input
              id="trackValue"
              type={mode === "email" ? "email" : "text"}
              placeholder={mode === "trackingId" ? "e.g. APP-7K3QX9" : "e.g. jane@example.com"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Searching..." : "Check Status"}
          </button>
        </form>

        {applications && (
          <div className="results">
            {applications.map((app) => (
              <div className="card result-card" key={app.trackingId}>
                <div className="result-header">
                  <div>
                    <div className="result-id">{app.trackingId}</div>
                    <h3>{app.position}</h3>
                  </div>
                  <span className={`status-badge status-${app.status.replace(/\s/g, "-")}`}>{app.status}</span>
                </div>
                <StatusTimeline status={app.status} />
                <p className="hint">Last updated {new Date(app.lastUpdated).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
