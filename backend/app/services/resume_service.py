from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Certification, Education, Experience, Project, Resume, Skill
from ..schemas import ResumeIn

SCALAR_FIELDS = ("title", "template", "full_name", "email", "phone", "location", "linkedin", "github", "portfolio", "summary")


def list_resumes(db: Session, user_id: int) -> list[Resume]:
    stmt = select(Resume).where(Resume.user_id == user_id).order_by(Resume.updated_at.desc(), Resume.id.desc())
    return list(db.scalars(stmt))


def get_owned_resume(db: Session, user_id: int, resume_id: int) -> Resume | None:
    """Returns None when the resume does not exist OR belongs to someone else."""
    return db.scalar(select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id))


def _apply(resume: Resume, data: ResumeIn) -> None:
    for field in SCALAR_FIELDS:
        setattr(resume, field, getattr(data, field))
    resume.education = [Education(**e.model_dump()) for e in data.education]
    resume.experience = [Experience(**e.model_dump()) for e in data.experience]
    resume.projects = [Project(**p.model_dump()) for p in data.projects]
    resume.skills = [Skill(**s.model_dump()) for s in data.skills]
    resume.certifications = [Certification(**c.model_dump()) for c in data.certifications]


def create_resume(db: Session, user_id: int, data: ResumeIn) -> Resume:
    resume = Resume(user_id=user_id)
    _apply(resume, data)
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


def update_resume(db: Session, resume: Resume, data: ResumeIn) -> Resume:
    _apply(resume, data)
    db.commit()
    db.refresh(resume)
    return resume


def delete_resume(db: Session, resume: Resume) -> None:
    db.delete(resume)
    db.commit()
