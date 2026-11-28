# ResumeForge

ResumeForge is a web app where students and job seekers build resumes, preview them live on an A4 sheet, get rule-based quality suggestions, and download a PDF. It is a B.Tech CSE minor project.

**Stack:** React (Vite) frontend, FastAPI (Python) backend, MySQL database.

## Features

- Register and log in (passwords hashed with BCrypt, session cookie). Each user only sees their own resumes.
- Dashboard with resume list, last-updated times, create, edit and delete (with confirmation) and an empty state.
- Resume builder with a split screen: editor on the left, live A4 preview on the right.
  Sections: personal information, summary, education, skills, projects, experience, certifications. Repeated entries can be added and removed.
- Two templates: Modern Professional and Classic Professional.
- Resume quality checker: transparent, rule-based checks on the data you entered (missing contact details, empty or short summary, missing education or skills, projects without descriptions, over-long text). It is **not** an ATS score and uses no AI.
- PDF download through the browser print dialog, using a print stylesheet that outputs only the resume on A4 pages.
- Saves to MySQL. Updating a resume edits the same record, it never duplicates it.

## Project structure

```
ResumeForge/
  backend/
    app/
      main.py            FastAPI app, session + CORS setup
      config.py          reads environment variables
      database.py        SQLAlchemy engine and session
      models.py          7 tables: users, resumes, education, experience, projects, skills, certifications
      schemas.py         request/response validation (Pydantic)
      security.py        BCrypt hashing
      deps.py            "current logged-in user" dependency
      routers/           auth.py, resumes.py  (HTTP endpoints)
      services/          resume_service.py (database logic), quality.py (checker rules)
    tests/               pytest API tests, plus e2e_browser.py (optional)
    schema.sql           optional manual schema
    requirements.txt, .env.example
  frontend/
    src/
      pages/             Landing, AuthPage (login/register), Dashboard, Builder, Quality, NotFound
      components/        ResumePreview, QualityReport, form components, dialogs
      layouts/           AppLayout (sidebar + top bar)
      hooks/             useAuth, useToast, useFitScale
      services/api.js    all calls to the backend
      styles/            global.css (app), resume.css (templates + print)
      utils/
    package.json, vite.config.js, .env.example
```

## Prerequisites

- Python 3.11 or newer
- Node.js 18 or newer
- MySQL 8 (MariaDB 10.x also works)

## 1. Database setup

Create an empty database and a user (change the password):

```sql
CREATE DATABASE resumeforge CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'resumeforge'@'localhost' IDENTIFIED BY '2005';
GRANT ALL PRIVILEGES ON resumeforge.* TO 'resumeforge'@'localhost';
FLUSH PRIVILEGES;
```

The backend creates all tables automatically on first start. If you prefer to create them yourself, run `backend/schema.sql`.

## 2. Backend setup

```bash
cd backend
python -m venv venv
# Windows:  venv\Scripts\activate
# Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # Windows: copy .env.example .env
```

Edit `.env` and set your MySQL password and a long random `SECRET_KEY`:

| Variable | Meaning |
|---|---|
| `DATABASE_URL` | `mysql+pymysql://USER:PASSWORD@localhost:3306/resumeforge` |
| `SECRET_KEY` | signs the login session cookie. Use a long random string |
| `FRONTEND_ORIGIN` | address of the frontend, default `http://localhost:5173` |

If `DATABASE_URL` is not set, the backend falls back to a local SQLite file so you can try it without MySQL. Use MySQL for the real project.

Start the API:

```bash
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: http://localhost:8000/docs

## 3. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The dev server forwards `/api` calls to the backend on port 8000 (change with `VITE_API_TARGET` if needed).

Production build: `npm run build`.

## Demo workflow

1. Open the site and choose **Get started**, then create an account.
2. On the dashboard choose **Create a resume**.
3. Fill in Personal, Summary, Education, Skills, Projects and Experience. Watch the preview update.
4. Open the **Checks** tab to see quality suggestions and fix them. Use the score button in the top bar to jump there.
5. Switch between **Modern Professional** and **Classic Professional**.
6. Choose **Save** (or press Ctrl+S).
7. Choose **Download PDF**. In the print dialog set the destination to "Save as PDF" and leave margins on default.
8. Refresh the page or restart both servers: your resume is still on the dashboard.

## Tests

```bash
cd backend
python -m pytest -q
```

Runs 7 API tests (login, hashing, CRUD, no duplicates on update, ownership, validation, quality checker) on a temporary SQLite database. To run them on MySQL, create an empty `resumeforge_test` database and run:

```bash
TEST_DATABASE_URL="mysql+pymysql://USER:PASSWORD@localhost:3306/resumeforge_test" python -m pytest -q
```

`backend/tests/e2e_browser.py` is an optional Playwright browser test of the full flow. It needs `pip install playwright`, a Chromium install, and both servers running.

## What was verified

Checked on the build machine: backend tests pass on SQLite and on MariaDB 10.11; `schema.sql` loads; a saved resume survives a backend restart; passwords are stored as BCrypt hashes; another user gets 404 for your resume; the frontend builds; a headless Chromium run covered register, create, live preview, save, refresh persistence, checker, template switch, no-duplicate update, delete, mobile layouts with no console errors; the print output is a single A4 page for a normal resume and flows onto several A4 pages for a long one.

Not verified: MySQL 8 itself (MariaDB was used because it is MySQL-compatible), Safari and Firefox, and the real PDF print dialog in desktop Chrome or Edge (the PDF was produced by headless Chromium using the same print stylesheet).

## Known limitations

- Dates are free text (for example `2025` or `Jun 2025`), not date pickers.
- No password reset, email verification or profile page.
- The checker looks only at what is filled in. It cannot judge how well something is written.
- Unsaved changes trigger the browser's leave-page warning only when closing or reloading the tab, not when using in-app links.
- The session cookie is not marked secure because local development runs on http. Enable HTTPS and set `https_only=True` in `app/main.py` before any real deployment.
- The resume shown on the landing and sign-in pages is an illustration, not real user data.
