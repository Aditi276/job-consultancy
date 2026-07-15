import "./StatusTimeline.css";

// The real progression path a candidate moves along.
// "Not Selected" is an alternate outcome, not a further step on this path -
// it can happen after any stage, so we show it separately rather than
// pretending it's step 5 of a straight line.
const STAGES = ["Submitted", "Under Review", "Shortlisted", "Selected"];

export default function StatusTimeline({ status }) {
  const isClosed = status === "Not Selected";
  const currentIndex = isClosed ? -1 : STAGES.indexOf(status);

  return (
    <div className="timeline" aria-label={`Application status: ${status}`}>
      <div className="timeline-track">
        {STAGES.map((stage, i) => {
          const reached = !isClosed && i <= currentIndex;
          const isCurrent = !isClosed && i === currentIndex;
          return (
            <div className="timeline-step" key={stage}>
              <div className={`timeline-dot ${reached ? "reached" : ""} ${isCurrent ? "current" : ""}`}>
                {reached ? "✓" : i + 1}
              </div>
              <div className={`timeline-label ${reached ? "reached" : ""}`}>{stage}</div>
              {i < STAGES.length - 1 && <div className={`timeline-line ${i < currentIndex ? "reached" : ""}`} />}
            </div>
          );
        })}
      </div>

      {isClosed && (
        <div className="timeline-closed">
          This application is closed: <strong>Not Selected</strong> for this role.
        </div>
      )}
    </div>
  );
}
