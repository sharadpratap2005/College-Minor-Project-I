import { useCountUp } from "../hooks/useCountUp";
import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from "lucide-react";

const SEVERITY = {
  high: { label: "Fix first", icon: OctagonAlert },
  medium: { label: "Worth improving", icon: AlertTriangle },
  low: { label: "Optional", icon: Info },
};

function ScoreRing({ score, label }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const shown = useCountUp(score);
  const tone = score >= 85 ? "good" : score >= 65 ? "ok" : "bad";
  return (
    <div className={`score-ring score-${tone}`}>
      <svg viewBox="0 0 108 108" width="108" height="108" role="img" aria-label={`Quality ${score} out of 100`}>
        <circle cx="54" cy="54" r={radius} className="ring-track" />
        <circle
          cx="54" cy="54" r={radius} className="ring-value"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
          transform="rotate(-90 54 54)"
        />
      </svg>
      <div className="ring-text">
        <strong>{shown}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

export default function QualityReport({ report, loading, error, onJump }) {
  if (error) return <div className="notice notice-error">{error}</div>;
  if (!report) return <div className="skeleton-block" aria-busy="true" aria-label="Checking resume" />;

  return (
    <div className={`quality ${loading ? "is-refreshing" : ""}`}>
      <div className="quality-head">
        <ScoreRing score={report.score} label={report.label} />
        <div>
          <h3>Resume quality</h3>
          <p className="muted">
            Based on the details you have entered. This is not an ATS score and does not predict whether a resume will pass any screening.
          </p>
        </div>
      </div>

      {report.issues.length === 0 ? (
        <div className="notice notice-success">
          <CheckCircle2 size={16} /> No issues found. Read the preview once more before you download it.
        </div>
      ) : (
        <ul className="issue-list">
          {report.issues.map((issue, i) => {
            const Icon = SEVERITY[issue.severity].icon;
            return (
              <li key={i} className={`issue issue-${issue.severity}`} style={{ "--i": i }}>
                <Icon size={16} className="issue-icon" />
                <div>
                  <p className="issue-title">
                    {issue.message}
                    <span className="issue-meta">{SEVERITY[issue.severity].label}</span>
                  </p>
                  <p className="issue-suggestion">{issue.suggestion}</p>
                  {onJump && (
                    <button type="button" className="link-btn" onClick={() => onJump(issue.section)}>
                      Go to {issue.section.toLowerCase()}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {report.passed.length > 0 && (
        <div className="passed">
          <h4>Looking good</h4>
          <ul>
            {report.passed.map((p) => (
              <li key={p}><CheckCircle2 size={14} /> {p}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
