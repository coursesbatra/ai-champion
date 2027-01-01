from fastapi.testclient import TestClient

import analyzer
from main import app
from schema import ResumeAnalysis

client = TestClient(app)
JOB = "We need a React engineer who also knows Python."
RESULT = ResumeAnalysis(
    summary="A React developer.",
    matching_skills=["React"],
    gaps=[{"skill": "Python", "importance": "must have", "suggestion": "Build a FastAPI app"}],
    match_level="partial",
    reasoning="React is proven, Python is missing.",
)


def test_returns_a_validated_analysis(monkeypatch):
    monkeypatch.setattr(analyzer, "analyze", lambda resume, job: RESULT)
    response = client.post("/analyze", data={"job_description": JOB, "resume_text": "React, 12 years"})
    assert response.status_code == 200
    assert response.json()["gaps"][0]["skill"] == "Python"


def test_a_broken_pdf_is_rejected():
    files = {"resume_pdf": ("cv.pdf", b"not a pdf", "application/pdf")}
    assert client.post("/analyze", data={"job_description": JOB}, files=files).status_code == 400


def test_an_empty_request_is_rejected():
    assert client.post("/analyze", data={"job_description": JOB}).status_code == 400
