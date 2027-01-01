from typing import Literal

from pydantic import BaseModel, Field


class SkillGap(BaseModel):
    skill: str
    importance: Literal["must have", "nice to have"]
    suggestion: str = Field(description="One practical way to close this gap")


class ResumeAnalysis(BaseModel):
    """The model must fill in exactly this shape. The descriptions are part of the prompt."""

    summary: str = Field(description="Two or three sentences about the candidate")
    matching_skills: list[str] = Field(description="Skills the job asks for and the resume proves")
    gaps: list[SkillGap]
    match_level: Literal["strong", "partial", "weak"]
    reasoning: str = Field(description="Why this match level, with evidence from the resume")
