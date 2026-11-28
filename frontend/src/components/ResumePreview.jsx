import { Fragment } from "react";
import { cleanUrl, dateRange, hasText } from "../utils/resume";

function groupSkills(skills) {
  const groups = new Map();
  skills.filter((s) => hasText(s.name)).forEach((s) => {
    const key = hasText(s.category) ? s.category.trim() : "";
    groups.set(key, [...(groups.get(key) || []), s.name.trim()]);
  });
  return [...groups.entries()];
}

function Lines({ text }) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length <= 1) return <p className="r-text">{lines[0]}</p>;
  return (
    <ul className="r-bullets">
      {lines.map((line, i) => (
        <li key={i}>{line.replace(/^[-•*]\s*/, "")}</li>
      ))}
    </ul>
  );
}

function Section({ title, children }) {
  return (
    <section className="r-section">
      <h2 className="r-heading">{title}</h2>
      {children}
    </section>
  );
}

export default function ResumePreview({ resume }) {
  const r = resume;
  const education = r.education.filter((e) => hasText(e.institution) || hasText(e.degree));
  const experience = r.experience.filter((e) => hasText(e.company) || hasText(e.job_title));
  const projects = r.projects.filter((p) => hasText(p.title));
  const certifications = r.certifications.filter((c) => hasText(c.name));
  const skillGroups = groupSkills(r.skills);

  const contact = [r.email, r.phone, r.location].filter(hasText);
  const links = [r.linkedin, r.github, r.portfolio].filter(hasText);

  return (
    <article className={`sheet sheet-${r.template}`} id="resume-sheet">
      <header className="r-header">
        <h1 className={hasText(r.full_name) ? "r-name" : "r-name r-placeholder"}>{hasText(r.full_name) ? r.full_name : "Your name"}</h1>
        {contact.length > 0 && (
          <p className="r-contact">
            {contact.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </p>
        )}
        {links.length > 0 && (
          <p className="r-contact r-links">
            {links.map((l) => (
              <span key={l}>{cleanUrl(l)}</span>
            ))}
          </p>
        )}
      </header>

      {hasText(r.summary) && (
        <Section title="Summary">
          <p className="r-text">{r.summary}</p>
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Education">
          {education.map((e, i) => (
            <div className="r-entry" key={i}>
              <div className="r-row">
                <strong>{e.institution || e.degree}</strong>
                <span className="r-date">{dateRange(e.start_date, e.end_date)}</span>
              </div>
              <div className="r-row r-sub">
                <span>{[e.degree, e.field_of_study].filter(hasText).join(", ")}</span>
                {hasText(e.grade) && <span>{e.grade}</span>}
              </div>
            </div>
          ))}
        </Section>
      )}

      {skillGroups.length > 0 && (
        <Section title="Skills">
          {skillGroups.map(([category, names]) => (
            <div className="r-skill-row" key={category || "all"}>
              {category && <span className="r-skill-label">{category}</span>}
              <span className="r-skill-list">
                {names.map((n) => (
                  <Fragment key={n}>
                    <span className="r-chip">{n}</span>{" "}
                  </Fragment>
                ))}
              </span>
            </div>
          ))}
        </Section>
      )}

      {experience.length > 0 && (
        <Section title="Experience">
          {experience.map((e, i) => (
            <div className="r-entry" key={i}>
              <div className="r-row">
                <strong>{e.job_title || e.company}</strong>
                <span className="r-date">{dateRange(e.start_date, e.end_date)}</span>
              </div>
              {hasText(e.job_title) && hasText(e.company) && <div className="r-sub">{e.company}</div>}
              {hasText(e.description) && <Lines text={e.description} />}
            </div>
          ))}
        </Section>
      )}

      {projects.length > 0 && (
        <Section title="Projects">
          {projects.map((p, i) => (
            <div className="r-entry" key={i}>
              <div className="r-row">
                <strong>{p.title}</strong>
                {hasText(p.url) && <span className="r-date">{cleanUrl(p.url)}</span>}
              </div>
              {hasText(p.technologies) && <div className="r-sub r-tech">{p.technologies}</div>}
              {hasText(p.description) && <Lines text={p.description} />}
            </div>
          ))}
        </Section>
      )}

      {certifications.length > 0 && (
        <Section title="Certifications">
          {certifications.map((c, i) => (
            <div className="r-entry" key={i}>
              <div className="r-row">
                <strong>{c.name}</strong>
                <span className="r-date">{c.date}</span>
              </div>
              {hasText(c.issuer) && <div className="r-sub">{c.issuer}</div>}
            </div>
          ))}
        </Section>
      )}
    </article>
  );
}
