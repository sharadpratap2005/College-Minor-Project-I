import { Plus, X } from "lucide-react";
import { TextArea, TextField } from "./Field";
import RepeatableList from "./RepeatableList";
import { blankEntry } from "../utils/resume";

export function PersonalEditor({ resume, set }) {
  return (
    <div className="form-grid">
      <TextField label="Full name" value={resume.full_name} onChange={(v) => set({ full_name: v })} autoComplete="name" wide />
      <TextField label="Email" type="email" value={resume.email} onChange={(v) => set({ email: v })} autoComplete="email" />
      <TextField label="Phone" value={resume.phone} onChange={(v) => set({ phone: v })} autoComplete="tel" placeholder="+91 98765 43210" />
      <TextField label="Location" value={resume.location} onChange={(v) => set({ location: v })} placeholder="City, State" wide />
      <TextField label="LinkedIn" value={resume.linkedin} onChange={(v) => set({ linkedin: v })} placeholder="linkedin.com/in/your-name" />
      <TextField label="GitHub" value={resume.github} onChange={(v) => set({ github: v })} placeholder="github.com/your-name" />
      <TextField label="Portfolio" value={resume.portfolio} onChange={(v) => set({ portfolio: v })} placeholder="your-site.com" wide />
    </div>
  );
}

export function SummaryEditor({ resume, set }) {
  const words = resume.summary.trim() ? resume.summary.trim().split(/\s+/).length : 0;
  return (
    <TextArea
      label="Professional summary"
      rows={7}
      value={resume.summary}
      onChange={(v) => set({ summary: v })}
      maxLength={2000}
      hint={`${words} words. Two to four sentences about your background and what you are looking for works well.`}
    />
  );
}

export function EducationEditor({ resume, set }) {
  return (
    <RepeatableList
      items={resume.education}
      blank={blankEntry.education}
      onChange={(education) => set({ education })}
      addLabel="Add education"
      emptyText="No education added yet."
      titleOf={(e) => e.institution}
      renderFields={(e, up) => (
        <>
          <TextField label="Institution" value={e.institution} onChange={(v) => up({ institution: v })} wide />
          <TextField label="Degree" value={e.degree} onChange={(v) => up({ degree: v })} placeholder="B.Tech" />
          <TextField label="Field of study" value={e.field_of_study} onChange={(v) => up({ field_of_study: v })} placeholder="Computer Science" />
          <TextField label="Start date" value={e.start_date} onChange={(v) => up({ start_date: v })} placeholder="2023" />
          <TextField label="End date" value={e.end_date} onChange={(v) => up({ end_date: v })} placeholder="2027" />
          <TextField label="Grade or CGPA" value={e.grade} onChange={(v) => up({ grade: v })} wide />
        </>
      )}
    />
  );
}

export function SkillsEditor({ resume, set }) {
  const skills = resume.skills;
  const update = (i, patch) => set({ skills: skills.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) });
  return (
    <div className="repeat">
      {skills.length === 0 && <p className="repeat-empty">No skills added yet.</p>}
      <div className="skill-rows">
        {skills.map((s, i) => (
          <div className="skill-row" key={i}>
            <input className="input" placeholder="Skill" aria-label={`Skill ${i + 1} name`} value={s.name} onChange={(e) => update(i, { name: e.target.value })} />
            <input className="input" placeholder="Category (optional)" aria-label={`Skill ${i + 1} category`} value={s.category} onChange={(e) => update(i, { category: e.target.value })} />
            <button type="button" className="icon-btn icon-btn-danger" aria-label={`Remove skill ${i + 1}`} onClick={() => set({ skills: skills.filter((_, idx) => idx !== i) })}>
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-outline btn-block" onClick={() => set({ skills: [...skills, { ...blankEntry.skills }] })}>
        <Plus size={16} /> Add skill
      </button>
    </div>
  );
}

export function ProjectsEditor({ resume, set }) {
  return (
    <RepeatableList
      items={resume.projects}
      blank={blankEntry.projects}
      onChange={(projects) => set({ projects })}
      addLabel="Add project"
      emptyText="No projects added yet."
      titleOf={(p) => p.title}
      renderFields={(p, up) => (
        <>
          <TextField label="Project title" value={p.title} onChange={(v) => up({ title: v })} wide />
          <TextField label="Technologies used" value={p.technologies} onChange={(v) => up({ technologies: v })} placeholder="Python, FastAPI, MySQL" wide />
          <TextField label="Project URL (optional)" value={p.url} onChange={(v) => up({ url: v })} wide />
          <TextArea label="Description" rows={4} value={p.description} onChange={(v) => up({ description: v })} hint="Put each point on its own line to show bullets." />
        </>
      )}
    />
  );
}

export function ExperienceEditor({ resume, set }) {
  return (
    <RepeatableList
      items={resume.experience}
      blank={blankEntry.experience}
      onChange={(experience) => set({ experience })}
      addLabel="Add experience"
      emptyText="No experience added. This section is optional."
      titleOf={(e) => [e.job_title, e.company].filter(Boolean).join(" at ")}
      renderFields={(e, up) => (
        <>
          <TextField label="Job title" value={e.job_title} onChange={(v) => up({ job_title: v })} />
          <TextField label="Company" value={e.company} onChange={(v) => up({ company: v })} />
          <TextField label="Start date" value={e.start_date} onChange={(v) => up({ start_date: v })} placeholder="Jun 2025" />
          <TextField label="End date" value={e.end_date} onChange={(v) => up({ end_date: v })} placeholder="Present" />
          <TextArea label="Description" rows={4} value={e.description} onChange={(v) => up({ description: v })} hint="Put each point on its own line to show bullets." />
        </>
      )}
    />
  );
}

export function CertificationsEditor({ resume, set }) {
  return (
    <RepeatableList
      items={resume.certifications}
      blank={blankEntry.certifications}
      onChange={(certifications) => set({ certifications })}
      addLabel="Add certification"
      emptyText="No certifications added. This section is optional."
      titleOf={(c) => c.name}
      renderFields={(c, up) => (
        <>
          <TextField label="Certification name" value={c.name} onChange={(v) => up({ name: v })} wide />
          <TextField label="Issuing organization" value={c.issuer} onChange={(v) => up({ issuer: v })} />
          <TextField label="Date (optional)" value={c.date} onChange={(v) => up({ date: v })} placeholder="Mar 2026" />
        </>
      )}
    />
  );
}
