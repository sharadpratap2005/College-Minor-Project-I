import { Link } from "react-router-dom";
import { ClipboardCheck, Download, LayoutTemplate, Save } from "lucide-react";
import Logo from "../components/Logo";
import ResumePreview from "../components/ResumePreview";
import { useAuth } from "../hooks/useAuth";
import { SAMPLE_RESUME } from "../utils/sample";

const FEATURES = [
  { icon: LayoutTemplate, title: "Two clean templates", text: "Modern or Classic. Switch at any time and your content stays put." },
  { icon: ClipboardCheck, title: "Quality checks", text: "Plain rules point out missing contact details, thin summaries and empty project descriptions." },
  { icon: Download, title: "A4 PDF export", text: "Download exactly what you see in the preview, with sensible margins and page breaks." },
  { icon: Save, title: "Saved to your account", text: "Come back later, edit a resume, or keep one version per job you apply for." },
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo />
        <nav>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary">Open dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Log in</Link>
              <Link to="/register" className="btn btn-primary">Get started</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>Write the resume once. Keep it sharp for every application.</h1>
          <p className="hero-sub">
            ResumeForge gives students and job seekers a focused editor, a live A4 preview and a simple checker that tells you what is missing before a recruiter does.
          </p>
          <div className="hero-actions">
            <Link to={user ? "/builder/new" : "/register"} className="btn btn-primary btn-lg">Build your resume</Link>
            {!user && <Link to="/login" className="btn btn-outline btn-lg">I already have an account</Link>}
          </div>
        </div>
        <div className="hero-art" aria-label="Example of a resume made with ResumeForge">
          <div className="hero-sheet">
            <ResumePreview resume={SAMPLE_RESUME} />
          </div>
          <div className="hero-caption">Sample resume, Modern Professional template</div>
        </div>
      </section>

      <section className="features">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div className="feature" key={title}>
            <Icon size={20} />
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <footer className="landing-foot">
        <Logo size={22} />
        <span className="muted">B.Tech CSE minor project</span>
      </footer>
    </div>
  );
}
