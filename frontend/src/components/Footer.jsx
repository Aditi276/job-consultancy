export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--line)", padding: "28px 0", marginTop: "auto" }}>
      <div className="container" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <span style={{ color: "var(--ink-soft)", fontSize: 14 }}>&copy; {new Date().getFullYear()} Meridian Careers</span>
        <span style={{ color: "var(--ink-soft)", fontSize: 14 }}>
          Shortlisted candidates are contacted directly by our team.
        </span>
      </div>
    </footer>
  );
}
