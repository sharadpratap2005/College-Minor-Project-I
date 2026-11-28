import re, sys, time
from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:5173"
SH = "/home/claude/shots"
errors, failed = [], []
EMAIL = f"e2e{int(time.time())}@example.com"

def step(msg): print("OK  ", msg, flush=True)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: failed.append(f"{r.status} {r.url}") if r.status >= 500 else None)

    page.goto(BASE); page.wait_for_timeout(600); page.screenshot(path=f"{SH}/01-landing.png"); step("landing renders")
    page.goto(BASE + "/register"); page.screenshot(path=f"{SH}/02-register.png")
    page.get_by_label("Full name").fill("Aditi Verma")
    page.get_by_label("Email").fill(EMAIL)
    page.get_by_label("Password").fill("ResumePass123")
    page.get_by_role("button", name="Create account").click()
    page.wait_for_url("**/dashboard"); page.wait_for_timeout(400)
    expect(page.get_by_text("No resumes yet")).to_be_visible(); page.screenshot(path=f"{SH}/03-dashboard-empty.png"); step("register + empty dashboard")

    page.get_by_role("link", name="Create a resume").first.click()
    page.wait_for_url("**/builder/new"); page.wait_for_timeout(500)
    page.get_by_label("Resume title").fill("Software Intern Resume")
    page.get_by_label("Phone").fill("+91 98765 43210")
    page.get_by_label("Location").fill("Agra, Uttar Pradesh")
    page.get_by_label("LinkedIn").fill("linkedin.com/in/aditi-demo")
    page.get_by_label("GitHub").fill("github.com/aditi-demo")
    page.get_by_role("button", name=re.compile("^Summary")).click()
    page.get_by_label("Professional summary").fill("Third-year B.Tech CSE student who enjoys building full-stack web applications. I have built projects with Python, Java and MySQL and I am looking for a software internship to learn from an engineering team.")
    page.get_by_role("button", name=re.compile("^Education")).click()
    page.get_by_role("button", name="Add education").click()
    page.get_by_label("Institution").fill("Dr. B.R. Ambedkar University of Technology")
    page.get_by_label("Degree").fill("B.Tech"); page.get_by_label("Field of study").fill("Computer Science")
    page.get_by_label("Start date").fill("2023"); page.get_by_label("End date").fill("2027"); page.get_by_label("Grade or CGPA").fill("CGPA 8.2")
    page.get_by_role("button", name=re.compile("^Skills")).click()
    for i, (n, c) in enumerate([("Python","Languages"),("Java","Languages"),("SQL","Languages"),("React","Tools"),("MySQL","Tools"),("Git","Tools")]):
        page.get_by_role("button", name="Add skill").click()
        page.get_by_label(f"Skill {i+1} name").fill(n); page.get_by_label(f"Skill {i+1} category").fill(c)
    page.get_by_role("button", name=re.compile("^Projects")).click()
    page.get_by_role("button", name="Add project").click()
    page.get_by_label("Project title").fill("ResumeForge")
    page.get_by_label("Technologies used").fill("React, FastAPI, MySQL")
    page.get_by_label("Description").fill("Resume builder with live A4 preview and PDF export.\nDesigned the REST API and the MySQL schema.")
    page.get_by_role("button", name=re.compile("^Experience")).click()
    page.get_by_role("button", name="Add experience").click()
    page.get_by_label("Job title").fill("Web Development Intern"); page.get_by_label("Company").fill("Sample Technologies")
    page.get_by_label("Start date").fill("Jun 2025"); page.get_by_label("End date").fill("Aug 2025")
    page.get_by_label("Description").fill("Built reusable form components in React.\nFixed 12 UI bugs reported by the QA team.")
    page.get_by_role("button", name=re.compile("^Certifications")).click()
    page.get_by_role("button", name="Add certification").click()
    page.get_by_label("Certification name").fill("Database Management Fundamentals"); page.get_by_label("Issuing organization").fill("Sample Learning Platform")
    expect(page.locator("#resume-sheet")).to_contain_text("Aditi Verma"); step("live preview updates while typing")
    page.get_by_role("button", name="Personal").click(); page.wait_for_timeout(700)
    page.get_by_role("button", name="Save", exact=True).click()
    page.wait_for_url(re.compile(r".*/builder/\d+$")); page.wait_for_timeout(500)
    rid = page.url.rsplit("/", 1)[1]; step(f"saved, created resume id {rid} (URL switched from /new)")
    page.screenshot(path=f"{SH}/04-builder-modern.png")

    page.reload(); page.wait_for_timeout(900)
    expect(page.get_by_label("Resume title")).to_have_value("Software Intern Resume")
    expect(page.locator("#resume-sheet")).to_contain_text("ResumeForge"); expect(page.locator("#resume-sheet")).to_contain_text("Web Development Intern")
    step("data persists after browser refresh")

    page.get_by_role("button", name="Checks").click(); page.wait_for_timeout(900); page.screenshot(path=f"{SH}/05-checks.png")
    expect(page.get_by_text("Resume quality")).to_be_visible(); step("quality checker shows a report")

    page.get_by_role("radio", name="Classic Professional").click(); page.wait_for_timeout(400)
    page.screenshot(path=f"{SH}/06-builder-classic.png"); step("classic template renders")
    page.get_by_role("button", name="Save", exact=True).click(); page.wait_for_timeout(700)
    page.get_by_role("link", name="Dashboard").click(); page.wait_for_timeout(700)
    expect(page.locator(".resume-card")).to_have_count(1); step("update did not create a duplicate")
    page.screenshot(path=f"{SH}/07-dashboard.png")

    page.get_by_role("link", name="Quality checker").click(); page.wait_for_timeout(900); page.screenshot(path=f"{SH}/08-quality-page.png"); step("quality page")

    # PDF export: open the builder, emulate print, create A4 PDF
    page.goto(f"{BASE}/builder/{rid}"); page.wait_for_timeout(900)
    page.pdf(path="/home/claude/shots/resume.pdf", format="A4", prefer_css_page_size=True, print_background=True)
    step("PDF generated from print stylesheet")

    # mobile
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    mp = m.new_page(); mp.on("pageerror", lambda e: errors.append("mobile: " + str(e)))
    mp.goto(BASE + "/login"); mp.get_by_label("Email").fill(EMAIL); mp.get_by_label("Password").fill("ResumePass123")
    mp.get_by_role("button", name="Log in").click(); mp.wait_for_url("**/dashboard"); mp.wait_for_timeout(500); mp.screenshot(path=f"{SH}/09-mobile-dashboard.png")
    mp.goto(f"{BASE}/builder/{rid}"); mp.wait_for_timeout(900); mp.screenshot(path=f"{SH}/10-mobile-edit.png")
    mp.get_by_role("tab", name="Preview").click(); mp.wait_for_timeout(500); mp.screenshot(path=f"{SH}/11-mobile-preview.png"); step("mobile layouts")
    overflow = mp.evaluate("document.documentElement.scrollWidth > window.innerWidth"); print("     mobile horizontal overflow:", overflow)

    # delete flow
    page.get_by_role("link", name="Dashboard").click(); page.wait_for_timeout(500)
    page.get_by_role("button", name=re.compile("^Delete")).click(); page.wait_for_timeout(300); page.screenshot(path=f"{SH}/12-delete-confirm.png")
    page.get_by_role("button", name="Delete resume").click(); page.wait_for_timeout(700)
    expect(page.get_by_text("No resumes yet")).to_be_visible(); step("delete with confirmation")
    page.reload(); page.wait_for_timeout(600); expect(page.get_by_text("No resumes yet")).to_be_visible(); step("deletion persists after refresh")
    b.close()

print("console/page errors:", errors or "none"); print("5xx responses:", failed or "none")
