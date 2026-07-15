import { useState } from "react";
import { submitApplication } from "../api";
import "./Apply.css";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  position: "",
  qualification: "",
  coverMessage: "",
};

export default function Apply() {
  const [form, setForm] = useState(initialForm);
  const [resume, setResume] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { trackingId }

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload your resume as a PDF file.");
      setResume(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume file is too large. Maximum size is 5MB.");
      setResume(null);
      return;
    }
    setError("");
    setResume(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!resume) {
      setError("Please attach your resume as a PDF file.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      formData.append("resume", resume);

      const data = await submitApplication(formData);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="page">
        <div className="container narrow">
          <div className="card confirmation">
            <h2>Application submitted</h2>
            <p>Save this Application ID - you'll need it to check your status later.</p>
            <div className="tracking-id">{result.trackingId}</div>
            <p className="hint">
              We also matched this application to the email address you provided, so you can look
              it up either way on the Track Application page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container narrow">
        <h1>Apply for a role</h1>
        <p>Fill in your details below. Fields marked * are required.</p>

        <form className="card" onSubmit={handleSubmit}>
          {error && <div className="error-banner">{error}</div>}

          <div className="row-2">
            <div className="field">
              <label htmlFor="fullName">Full Name *</label>
              <input
                id="fullName"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </div>
          </div>

          <div className="row-2">
            <div className="field">
              <label htmlFor="phone">Phone Number *</label>
              <input
                id="phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="position">Position Applied For *</label>
              <input
                id="position"
                type="text"
                required
                placeholder="e.g. Software Engineer"
                value={form.position}
                onChange={(e) => updateField("position", e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="qualification">Qualification / Experience *</label>
            <textarea
              id="qualification"
              required
              placeholder="e.g. B.Tech in Computer Science, 2 years experience in web development"
              value={form.qualification}
              onChange={(e) => updateField("qualification", e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="coverMessage">Cover Message (optional)</label>
            <textarea
              id="coverMessage"
              placeholder="Anything else you'd like us to know"
              value={form.coverMessage}
              onChange={(e) => updateField("coverMessage", e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="resume">Resume (PDF, max 5MB) *</label>
            <label htmlFor="resume" className={`file-drop ${resume ? "has-file" : ""}`}>
              {resume ? `📄 ${resume.name}` : "Click to choose a PDF file"}
            </label>
            <input id="resume" type="file" accept="application/pdf" hidden onChange={handleFileChange} />
          </div>

          <button type="submit" className="btn btn-accent btn-block" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
}
