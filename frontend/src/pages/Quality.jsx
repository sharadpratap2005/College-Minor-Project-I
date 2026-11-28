import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { errorMessage, resumeApi } from "../services/api";
import { formatDate, toPayload } from "../utils/resume";
import QualityReport from "../components/QualityReport";

export default function Quality() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState(null);
  const [selected, setSelected] = useState(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    resumeApi.list()
      .then((list) => { setResumes(list); if (list.length) setSelected(list[0].id); })
      .catch((e) => setError(errorMessage(e, "Could not load your resumes.")));
  }, []);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setReport(null);
    setError("");
    setLoading(true);
    resumeApi.get(selected)
      .then((resume) => resumeApi.quality(toPayload(resume)))
      .then((data) => !cancelled && setReport(data))
      .catch((e) => !cancelled && setError(errorMessage(e, "Could not run the quality check.")))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [selected]);

  if (resumes === null && !error) return <div className="center-state"><Loader2 className="spin" size={22} /></div>;

  if (resumes && resumes.length === 0) {
    return (
      <div className="page">
        <div className="empty">
          <h4>Nothing to check yet</h4>
          <p className="muted">Save a resume first, then come back to see what could be stronger.</p>
          <Link to="/builder/new" className="btn btn-primary">Create a resume</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2 className="page-title">Quality checker</h2>
          <p className="muted">Rule-based checks on the details in your saved resumes. No AI model is involved.</p>
        </div>
      </div>
      <div className="quality-layout">
        <ul className="picker" aria-label="Choose a resume">
          {(resumes || []).map((r) => (
            <li key={r.id}>
              <button className={selected === r.id ? "is-active" : ""} onClick={() => setSelected(r.id)}>
                <strong>{r.title}</strong>
                <small>Edited {formatDate(r.updated_at)}</small>
              </button>
            </li>
          ))}
        </ul>
        <div className="card quality-card">
          <QualityReport report={report} loading={loading} error={error} onJump={() => selected && navigate(`/builder/${selected}`)} />
        </div>
      </div>
    </div>
  );
}
