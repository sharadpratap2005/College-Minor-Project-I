import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import {
  Award, BriefcaseBusiness, Check, ClipboardCheck, Download, FileText, FolderGit2,
  GraduationCap, Loader2, Menu, Save, Sparkles, UserRound, Wrench,
} from "lucide-react";
import { resumeApi, errorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useFitScale } from "../hooks/useFitScale";
import { TEMPLATES, emptyResume, hasText, toPayload } from "../utils/resume";
import ResumePreview from "../components/ResumePreview";
import QualityReport from "../components/QualityReport";
import {
  CertificationsEditor, EducationEditor, ExperienceEditor, PersonalEditor,
  ProjectsEditor, SkillsEditor, SummaryEditor,
} from "../components/SectionEditors";

const SECTIONS = [
  { id: "personal", label: "Personal", icon: UserRound, quality: "Personal information", Editor: PersonalEditor,
    filled: (r) => hasText(r.full_name) && hasText(r.email) },
  { id: "summary", label: "Summary", icon: FileText, quality: "Summary", Editor: SummaryEditor, filled: (r) => hasText(r.summary) },
  { id: "education", label: "Education", icon: GraduationCap, quality: "Education", Editor: EducationEditor, filled: (r) => r.education.length > 0 },
  { id: "skills", label: "Skills", icon: Wrench, quality: "Skills", Editor: SkillsEditor, filled: (r) => r.skills.length > 0 },
  { id: "projects", label: "Projects", icon: FolderGit2, quality: "Projects", Editor: ProjectsEditor, filled: (r) => r.projects.length > 0 },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness, quality: "Experience", Editor: ExperienceEditor, filled: (r) => r.experience.length > 0 },
  { id: "certifications", label: "Certifications", icon: Award, quality: "Certifications", Editor: CertificationsEditor, filled: (r) => r.certifications.length > 0 },
  { id: "checks", label: "Checks", icon: ClipboardCheck, quality: null },
];

export default function Builder() {
  const { id } = useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const { openMenu } = useOutletContext();

  const [resume, setResume] = useState(null);
  const [savedJson, setSavedJson] = useState("");
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [section, setSection] = useState("personal");
  const [mobileView, setMobileView] = useState("edit");
  const [report, setReport] = useState(null);
  const [reportError, setReportError] = useState("");
  const [checking, setChecking] = useState(false);
  const [previewRef, scale] = useFitScale(1);

  // Load an existing resume, or start a blank one.
  useEffect(() => {
    let cancelled = false;
    setResume(null);
    setLoadError("");
    setReport(null);
    if (isNew) {
      const blank = emptyResume(user);
      setResume(blank);
      setSavedJson("");
      return undefined;
    }
    resumeApi.get(id)
      .then((data) => {
        if (cancelled) return;
        setResume(data);
        setSavedJson(JSON.stringify(toPayload(data)));
      })
      .catch((e) => !cancelled && setLoadError(e.response?.status === 404 ? "This resume does not exist or belongs to another account." : errorMessage(e)));
    return () => { cancelled = true; };
  }, [id, isNew, user]);

  const currentJson = useMemo(() => (resume ? JSON.stringify(toPayload(resume)) : ""), [resume]);
  const dirty = resume !== null && currentJson !== savedJson;

  // Live quality check, debounced so it does not fire on every keystroke.
  useEffect(() => {
    if (!resume) return undefined;
    setChecking(true);
    const timer = setTimeout(() => {
      resumeApi.quality(toPayload(resume))
        .then((data) => { setReport(data); setReportError(""); })
        .catch((e) => setReportError(errorMessage(e, "Could not run the quality check.")))
        .finally(() => setChecking(false));
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentJson]);

  const set = useCallback((patch) => setResume((r) => ({ ...r, ...patch })), []);

  const save = useCallback(async () => {
    if (!resume || saving) return;
    if (!hasText(resume.title)) {
      toast("Give the resume a title before saving.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = toPayload(resume);
      const saved = isNew ? await resumeApi.create(payload) : await resumeApi.update(id, payload);
      setResume(saved);
      setSavedJson(JSON.stringify(toPayload(saved)));
      toast("Resume saved");
      if (isNew) navigate(`/builder/${saved.id}`, { replace: true });
    } catch (e) {
      toast(errorMessage(e, "Could not save the resume."), "error");
    } finally {
      setSaving(false);
    }
  }, [resume, saving, isNew, id, navigate, toast]);

  // Ctrl/Cmd+S saves. Leaving with unsaved changes asks for confirmation.
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    const onLeave = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [dirty]);

  const downloadPdf = () => {
    const previous = document.title;
    document.title = `${resume.full_name || resume.title} - Resume`;
    const restore = () => { document.title = previous; window.removeEventListener("afterprint", restore); };
    window.addEventListener("afterprint", restore);
    window.print();
  };

  const jumpTo = (sectionName) => {
    const target = SECTIONS.find((s) => s.quality === sectionName);
    if (target) { setSection(target.id); setMobileView("edit"); }
  };

  if (loadError) {
    return (
      <div className="center-state">
        <h2>Resume not found</h2>
        <p className="muted">{loadError}</p>
        <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>Back to dashboard</button>
      </div>
    );
  }
  if (!resume) {
    return <div className="center-state"><Loader2 className="spin" size={22} /><p className="muted">Loading resume…</p></div>;
  }

  const active = SECTIONS.find((s) => s.id === section);
  const issueCount = (name) => (report ? report.issues.filter((i) => i.section === name && i.severity !== "low").length : 0);

  return (
    <div className="builder">
      <div className="builder-bar no-print">
        <button className="icon-btn menu-btn" onClick={openMenu} aria-label="Open menu"><Menu size={18} /></button>
        <input
          className="title-input"
          value={resume.title}
          onChange={(e) => set({ title: e.target.value })}
          aria-label="Resume title"
          maxLength={150}
        />
        <span className={`save-state ${dirty ? "is-dirty" : ""}`}>
          {saving ? "Saving…" : dirty ? "Unsaved changes" : isNew ? "Not saved yet" : (<><Check size={14} /> Saved</>)}
        </span>
        {report && (
          <button className={`score-pill score-pill-${report.score >= 85 ? "good" : report.score >= 65 ? "ok" : "bad"}`} onClick={() => { setSection("checks"); setMobileView("edit"); }}>
            <Sparkles size={14} /> {report.score}
          </button>
        )}
        <button className="btn btn-outline" onClick={downloadPdf}><Download size={16} /> <span className="hide-sm">Download PDF</span></button>
        <button className="btn btn-primary" onClick={save} disabled={saving || (!dirty && !isNew)}>
          {saving ? <Loader2 className="spin" size={16} /> : <Save size={16} />} Save
        </button>
      </div>

      <div className="view-toggle no-print" role="tablist" aria-label="Editor or preview">
        <button role="tab" aria-selected={mobileView === "edit"} className={mobileView === "edit" ? "is-active" : ""} onClick={() => setMobileView("edit")}>Edit</button>
        <button role="tab" aria-selected={mobileView === "preview"} className={mobileView === "preview" ? "is-active" : ""} onClick={() => setMobileView("preview")}>Preview</button>
      </div>

      <div className="builder-body">
        <section className={`editor no-print ${mobileView === "edit" ? "" : "is-hidden"}`} aria-label="Resume editor">
          <nav className="section-tabs" aria-label="Resume sections">
            {SECTIONS.map(({ id: sid, label, icon: Icon, filled, quality }) => {
              const problems = quality ? issueCount(quality) : report ? report.issues.filter((i) => i.severity === "high").length : 0;
              return (
                <button key={sid} className={`section-tab ${section === sid ? "is-active" : ""}`} onClick={() => setSection(sid)} aria-current={section === sid}>
                  <Icon size={15} />
                  {label}
                  {sid === "checks" ? (problems > 0 && <span className="tab-badge">{problems}</span>) : filled(resume) && <span className="tab-dot" aria-label="has content" />}
                </button>
              );
            })}
          </nav>
          <div className="editor-panel">
            <div className="panel-body" key={section}>
            <h2 className="panel-title">{active.id === "checks" ? "Quality checks" : active.label}</h2>
            {active.id === "checks" ? (
              <QualityReport report={report} loading={checking} error={reportError} onJump={jumpTo} />
            ) : (
              <active.Editor resume={resume} set={set} />
            )}
            </div>
          </div>
        </section>

        <section className={`preview-pane ${mobileView === "preview" ? "" : "is-hidden"}`} aria-label="Resume preview">
          <div className="preview-toolbar no-print">
            <div className="segmented" role="radiogroup" aria-label="Template" style={{ "--idx": Math.max(0, TEMPLATES.findIndex((t) => t.id === resume.template)) }}>
              {TEMPLATES.map((t) => (
                <button key={t.id} role="radio" aria-checked={resume.template === t.id} className={resume.template === t.id ? "is-active" : ""} onClick={() => set({ template: t.id })} title={t.note}>
                  {t.name}
                </button>
              ))}
            </div>
          </div>
          <div className="preview-scroll" ref={previewRef}>
            <div className="sheet-frame" key={resume.template} style={{ zoom: scale }}>
              <ResumePreview resume={resume} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
