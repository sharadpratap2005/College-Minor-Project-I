import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ClipboardCheck, FilePlus2, FileText, Loader2, Pencil, Trash2 } from "lucide-react";
import { errorMessage, resumeApi } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { TEMPLATES, formatDate } from "../utils/resume";
import ConfirmDialog from "../components/ConfirmDialog";

const templateName = (id) => TEMPLATES.find((t) => t.id === id)?.name || id;

function PaperThumb({ template, name }) {
  return (
    <div className={`thumb thumb-${template}`} aria-hidden="true">
      <div className="thumb-name">{name || "Untitled"}</div>
      <i className="thumb-line w60" />
      <i className="thumb-rule" />
      <i className="thumb-line w90" /><i className="thumb-line w80" /><i className="thumb-line w70" />
      <i className="thumb-rule" />
      <i className="thumb-line w85" /><i className="thumb-line w55" />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState(null);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setError("");
    resumeApi.list().then(setResumes).catch((e) => setError(errorMessage(e, "Could not load your resumes.")));
  };
  useEffect(load, []);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await resumeApi.remove(toDelete.id);
      setResumes((list) => list.filter((r) => r.id !== toDelete.id));
      toast("Resume deleted");
      setToDelete(null);
    } catch (e) {
      toast(errorMessage(e, "Could not delete the resume."), "error");
    } finally {
      setDeleting(false);
    }
  };

  const latest = resumes?.[0];
  const firstName = user.name.split(" ")[0];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2 className="page-title">Welcome back, {firstName}</h2>
          <p className="muted">Pick up where you left off, or start a new resume.</p>
        </div>
      </div>

      {error && (
        <div className="notice notice-error">
          {error} <button className="link-btn" onClick={load}>Try again</button>
        </div>
      )}

      {!error && resumes === null && <div className="center-state"><Loader2 className="spin" size={22} /></div>}

      {resumes && (
        <>
          <div className="stat-strip">
            <div><strong>{resumes.length}</strong><span>{resumes.length === 1 ? "Resume" : "Resumes"}</span></div>
            <div><strong>{latest ? formatDate(latest.updated_at) : "None yet"}</strong><span>Last edited</span></div>
            <div><strong>{latest ? templateName(latest.template) : "None yet"}</strong><span>Latest template</span></div>
          </div>

          <div className="quick-actions">
            <Link to="/builder/new" className="action-tile"><FilePlus2 size={18} /><span><strong>Create a resume</strong><small>Start from a blank template</small></span></Link>
            <Link to="/quality" className="action-tile"><ClipboardCheck size={18} /><span><strong>Check quality</strong><small>Find gaps in a saved resume</small></span></Link>
            {latest && (
              <Link to={`/builder/${latest.id}`} className="action-tile"><Pencil size={18} /><span><strong>Continue editing</strong><small>{latest.title}</small></span></Link>
            )}
          </div>

          <h3 className="section-title">Your resumes</h3>
          {resumes.length === 0 ? (
            <div className="empty">
              <FileText size={28} />
              <h4>No resumes yet</h4>
              <p className="muted">Create your first resume and see it take shape in the live preview.</p>
              <Link to="/builder/new" className="btn btn-primary">Create a resume</Link>
            </div>
          ) : (
            <div className="resume-grid">
              {resumes.map((r, i) => (
                <article className="resume-card" key={r.id} style={{ "--i": i }}>
                  <button className="resume-open" onClick={() => navigate(`/builder/${r.id}`)} aria-label={`Open ${r.title}`}>
                    <PaperThumb template={r.template} name={r.full_name} />
                  </button>
                  <div className="resume-meta">
                    <div>
                      <h4>{r.title}</h4>
                      <p className="muted">{templateName(r.template)}</p>
                      <p className="muted">Edited {formatDate(r.updated_at).toLowerCase()}</p>
                    </div>
                    <div className="resume-actions">
                      <Link className="icon-btn" to={`/builder/${r.id}`} aria-label={`Edit ${r.title}`}><Pencil size={15} /></Link>
                      <button className="icon-btn icon-btn-danger" onClick={() => setToDelete(r)} aria-label={`Delete ${r.title}`}><Trash2 size={15} /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this resume?"
          message={`"${toDelete.title}" will be permanently removed. This cannot be undone.`}
          confirmLabel="Delete resume"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => !deleting && setToDelete(null)}
        />
      )}
    </div>
  );
}
