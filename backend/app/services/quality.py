"""Rule-based resume quality checker.

Every rule looks only at the data the user entered. This is NOT an ATS score
and no AI model is involved.
"""
from ..schemas import QualityIssue, QualityReport, ResumeIn

PENALTY = {"high": 15, "medium": 8, "low": 4}


def _filled(value: str) -> bool:
    return bool(value and value.strip())


def check_resume(resume: ResumeIn) -> QualityReport:
    issues: list[QualityIssue] = []
    passed: list[str] = []

    def issue(severity, section, message, suggestion):
        issues.append(QualityIssue(severity=severity, section=section, message=message, suggestion=suggestion))

    # Contact details
    if not _filled(resume.full_name):
        issue("high", "Personal information", "Your name is missing.", "Add your full name so it appears at the top of the resume.")
    if not _filled(resume.email):
        issue("high", "Personal information", "No email address.", "Add an email address that recruiters can reach you on.")
    if not _filled(resume.phone):
        issue("high", "Personal information", "No phone number.", "Add a phone number with your country code.")
    if _filled(resume.full_name) and _filled(resume.email) and _filled(resume.phone):
        passed.append("Name, email and phone are present")
    if not any(_filled(v) for v in (resume.linkedin, resume.github, resume.portfolio)):
        issue("low", "Personal information", "No profile links.", "Add a LinkedIn, GitHub or portfolio link if you have one.")

    # Summary
    words = len(resume.summary.split())
    if words == 0:
        issue("high", "Summary", "The professional summary is empty.", "Write 2 to 4 sentences about your background and what you are looking for.")
    elif words < 20:
        issue("medium", "Summary", f"The summary is very short ({words} words).", "Aim for about 30 to 80 words.")
    elif words > 100:
        issue("medium", "Summary", f"The summary is long ({words} words).", "Trim it to 30 to 80 words so it can be read quickly.")
    else:
        passed.append("Summary has a good length")

    # Education
    edu = [e for e in resume.education if _filled(e.institution) or _filled(e.degree)]
    if not edu:
        issue("high", "Education", "No education entry.", "Add your college or school with the degree you are pursuing.")
    else:
        incomplete = [e for e in edu if not (_filled(e.institution) and _filled(e.degree))]
        if incomplete:
            issue("medium", "Education", "An education entry is missing the institution or the degree.", "Fill in both the institution and the degree.")
        else:
            passed.append("Education is complete")

    # Skills
    skills = [s for s in resume.skills if _filled(s.name)]
    if not skills:
        issue("high", "Skills", "No skills listed.", "List the tools and languages you can use confidently.")
    elif len(skills) < 5:
        issue("medium", "Skills", f"Only {len(skills)} skill(s) listed.", "Add more of the skills you actually have, ideally 5 to 15.")
    elif len(skills) > 25:
        issue("low", "Skills", f"{len(skills)} skills listed.", "Keep the strongest skills so the list stays readable.")
    else:
        passed.append("Skills list has a healthy size")

    # Projects
    projects = [p for p in resume.projects if _filled(p.title)]
    if not projects:
        issue("medium", "Projects", "No projects listed.", "Add one or two projects that show what you can build.")
    else:
        empty = [p.title for p in projects if not _filled(p.description)]
        if empty:
            issue("medium", "Projects", f"No description for: {', '.join(empty[:3])}.", "Explain what the project does and what your part was.")
        else:
            passed.append("Every project has a description")
        if any(not _filled(p.technologies) for p in projects):
            issue("low", "Projects", "A project does not list its technologies.", "Name the languages and tools you used.")
        long_ones = [p.title for p in projects if len(p.description) > 600]
        if long_ones:
            issue("low", "Projects", f"Very long description for: {', '.join(long_ones[:3])}.", "Keep each project to 2 to 4 short lines.")

    # Experience (optional section, but check what is there)
    jobs = [x for x in resume.experience if _filled(x.company) or _filled(x.job_title)]
    for job in jobs:
        if not _filled(job.description):
            issue("medium", "Experience", f"No description for {job.job_title or job.company}.", "Describe what you did and what changed because of it.")
    if jobs and all(_filled(j.description) for j in jobs):
        passed.append("Every experience entry has a description")

    score = max(0, 100 - sum(PENALTY[i.severity] for i in issues))
    label = "Strong" if score >= 85 else "Good" if score >= 65 else "Needs work" if score >= 40 else "Incomplete"
    order = {"high": 0, "medium": 1, "low": 2}
    issues.sort(key=lambda i: order[i.severity])
    return QualityReport(score=score, label=label, issues=issues, passed=passed)
