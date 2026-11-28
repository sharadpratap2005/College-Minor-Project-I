from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import User
from ..schemas import QualityReport, ResumeIn, ResumeOut, ResumeSummary
from ..services import resume_service
from ..services.quality import check_resume

router = APIRouter(prefix="/api", tags=["resumes"])


def _owned_or_404(db: Session, user: User, resume_id: int):
    resume = resume_service.get_owned_resume(db, user.id, resume_id)
    if resume is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Resume not found.")
    return resume


@router.get("/resumes", response_model=list[ResumeSummary])
def list_my_resumes(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return resume_service.list_resumes(db, user.id)


@router.post("/resumes", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
def create(payload: ResumeIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return resume_service.create_resume(db, user.id, payload)


@router.get("/resumes/{resume_id}", response_model=ResumeOut)
def read(resume_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _owned_or_404(db, user, resume_id)


@router.put("/resumes/{resume_id}", response_model=ResumeOut)
def update(resume_id: int, payload: ResumeIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return resume_service.update_resume(db, _owned_or_404(db, user, resume_id), payload)


@router.delete("/resumes/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete(resume_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resume_service.delete_resume(db, _owned_or_404(db, user, resume_id))


@router.post("/quality-check", response_model=QualityReport)
def quality_check(payload: ResumeIn, user: User = Depends(get_current_user)):
    return check_resume(payload)
