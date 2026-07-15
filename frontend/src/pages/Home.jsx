import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <div className="page">
      <section className="container hero">
        <p className="eyebrow">Job Consultancy</p>
        <h1>
          Find your next role.
          <br />
          Track every step of the way.
        </h1>
        <p className="hero-sub">
          Meridian Careers connects candidates with open positions and gives you a clear,
          honest view of where your application stands - from submission to decision.
        </p>
        <div className="hero-actions">
          <Link to="/apply" className="btn btn-accent">
            Apply Now
          </Link>
          <Link to="/track" className="btn btn-ghost">
            Track My Application
          </Link>
        </div>
      </section>

      <section className="container how-it-works">
        <h2>How it works</h2>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-num">1</div>
            <h3>Submit</h3>
            <p>Fill out a short form and attach your resume as a PDF. You'll get a unique Application ID.</p>
          </div>
          <div className="step-card">
            <div className="step-num">2</div>
            <h3>We review</h3>
            <p>Our team reviews every application against the role's requirements.</p>
          </div>
          <div className="step-card">
            <div className="step-num">3</div>
            <h3>Track status</h3>
            <p>Check your Application ID or email anytime to see your current status.</p>
          </div>
          <div className="step-card">
            <div className="step-num">4</div>
            <h3>We reach out</h3>
            <p>If you're shortlisted or selected, our team will contact you directly.</p>
          </div>
        </div>
      </section>

      <section className="container privacy-note">
        <div className="card">
          <h3>A note on privacy</h3>
          <p>
            This website only ever shows you an application <strong>status</strong> - it never
            displays our team's personal contact details. If you're selected, we'll reach out to
            you directly using the phone number or email you provided on your application.
          </p>
        </div>
      </section>
    </div>
  );
}
