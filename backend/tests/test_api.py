import os
import tempfile

os.environ["DATABASE_URL"] = os.getenv("TEST_DATABASE_URL") or f"sqlite:///{tempfile.mkdtemp()}/test.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

PASSWORD = "StrongPass123"


def make_client(email: str) -> TestClient:
    client = TestClient(app)
    r = client.post("/api/auth/register", json={"name": "Test User", "email": email, "password": PASSWORD})
    assert r.status_code == 201, r.text
    return client


def sample_resume(**over):
    data = {
        "title": "My resume", "template": "modern", "full_name": "Test User", "email": "t@example.com",
        "phone": "+91 9000000000", "summary": "word " * 40,
        "education": [{"institution": "ABC College", "degree": "B.Tech", "field_of_study": "CSE"}],
        "skills": [{"name": n} for n in ("Python", "Java", "SQL", "React", "Git")],
        "projects": [{"title": "App", "description": "Does things", "technologies": "Python"}],
    }
    data.update(over)
    return data


def test_requires_login():
    assert TestClient(app).get("/api/resumes").status_code == 401


def test_register_login_logout_and_duplicate():
    c = make_client("a@example.com")
    assert c.get("/api/auth/me").json()["email"] == "a@example.com"
    dup = TestClient(app).post("/api/auth/register", json={"name": "Dup", "email": "A@example.com", "password": PASSWORD})
    assert dup.status_code == 409
    c.post("/api/auth/logout")
    assert c.get("/api/auth/me").json() is None
    bad = c.post("/api/auth/login", json={"email": "a@example.com", "password": "wrong-password"})
    assert bad.status_code == 401
    ok = c.post("/api/auth/login", json={"email": "a@example.com", "password": PASSWORD})
    assert ok.status_code == 200


def test_password_is_hashed():
    from app.database import SessionLocal
    from app.models import User
    make_client("hash@example.com")
    with SessionLocal() as db:
        user = db.query(User).filter_by(email="hash@example.com").one()
        assert user.password_hash != PASSWORD and user.password_hash.startswith("$2")


def test_crud_and_update_does_not_duplicate():
    c = make_client("crud@example.com")
    created = c.post("/api/resumes", json=sample_resume()).json()
    rid = created["id"]
    updated = c.put(f"/api/resumes/{rid}", json=sample_resume(title="Renamed", skills=[{"name": "Go"}]))
    assert updated.status_code == 200 and updated.json()["title"] == "Renamed"
    assert [s["name"] for s in updated.json()["skills"]] == ["Go"]
    assert len(c.get("/api/resumes").json()) == 1
    assert c.delete(f"/api/resumes/{rid}").status_code == 204
    assert c.get(f"/api/resumes/{rid}").status_code == 404


def test_ownership_is_enforced():
    owner = make_client("owner@example.com")
    other = make_client("other@example.com")
    rid = owner.post("/api/resumes", json=sample_resume()).json()["id"]
    assert other.get(f"/api/resumes/{rid}").status_code == 404
    assert other.put(f"/api/resumes/{rid}", json=sample_resume()).status_code == 404
    assert other.delete(f"/api/resumes/{rid}").status_code == 404
    assert other.get("/api/resumes").json() == []
    assert owner.get(f"/api/resumes/{rid}").status_code == 200


def test_validation_errors():
    c = make_client("val@example.com")
    assert c.post("/api/resumes", json=sample_resume(title="")).status_code == 422
    assert c.post("/api/resumes", json=sample_resume(template="fancy")).status_code == 422


def test_quality_checker():
    c = make_client("q@example.com")
    empty = c.post("/api/quality-check", json={"title": "x"}).json()
    assert empty["score"] < 40 and any(i["section"] == "Summary" for i in empty["issues"])
    good = c.post("/api/quality-check", json=sample_resume()).json()
    assert good["score"] > empty["score"] and good["passed"]
