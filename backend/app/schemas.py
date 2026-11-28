from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class Orm(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)


class UserOut(Orm):
    id: int
    name: str
    email: str


class EducationIn(Orm):
    institution: str = Field(default="", max_length=200)
    degree: str = Field(default="", max_length=150)
    field_of_study: str = Field(default="", max_length=150)
    start_date: str = Field(default="", max_length=30)
    end_date: str = Field(default="", max_length=30)
    grade: str = Field(default="", max_length=40)


class ExperienceIn(Orm):
    company: str = Field(default="", max_length=200)
    job_title: str = Field(default="", max_length=150)
    start_date: str = Field(default="", max_length=30)
    end_date: str = Field(default="", max_length=30)
    description: str = Field(default="", max_length=3000)


class ProjectIn(Orm):
    title: str = Field(default="", max_length=200)
    description: str = Field(default="", max_length=3000)
    technologies: str = Field(default="", max_length=300)
    url: str = Field(default="", max_length=255)


class SkillIn(Orm):
    name: str = Field(default="", max_length=100)
    category: str = Field(default="", max_length=100)


class CertificationIn(Orm):
    name: str = Field(default="", max_length=200)
    issuer: str = Field(default="", max_length=200)
    date: str = Field(default="", max_length=30)


class ResumeIn(Orm):
    title: str = Field(min_length=1, max_length=150)
    template: Literal["modern", "classic"] = "modern"
    full_name: str = Field(default="", max_length=120)
    email: str = Field(default="", max_length=255)
    phone: str = Field(default="", max_length=40)
    location: str = Field(default="", max_length=120)
    linkedin: str = Field(default="", max_length=255)
    github: str = Field(default="", max_length=255)
    portfolio: str = Field(default="", max_length=255)
    summary: str = Field(default="", max_length=2000)
    education: list[EducationIn] = []
    experience: list[ExperienceIn] = []
    projects: list[ProjectIn] = []
    skills: list[SkillIn] = []
    certifications: list[CertificationIn] = []


class ResumeOut(ResumeIn):
    id: int
    created_at: datetime
    updated_at: datetime


class ResumeSummary(Orm):
    id: int
    title: str
    template: str
    full_name: str
    updated_at: datetime


class QualityIssue(BaseModel):
    severity: Literal["high", "medium", "low"]
    section: str
    message: str
    suggestion: str


class QualityReport(BaseModel):
    score: int
    label: str
    issues: list[QualityIssue]
    passed: list[str]
