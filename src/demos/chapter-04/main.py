from io import BytesIO
from typing import Annotated

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from pypdf import PdfReader
from pypdf.errors import PyPdfError

import analyzer
from schema import ResumeAnalysis

app = FastAPI(title="AI Resume Analyzer")
MAX_BYTES = 5 * 1024 * 1024


def read_pdf(data: bytes) -> str:
    try:
        return "\n".join(page.extract_text() for page in PdfReader(BytesIO(data)).pages)
    except PyPdfError:
        raise HTTPException(400, "This file is not a readable PDF")


@app.post("/analyze")
def analyze_resume(
    job_description: Annotated[str, Form(min_length=20, max_length=20_000)],
    resume_text: Annotated[str | None, Form(max_length=50_000)] = None,
    resume_pdf: Annotated[UploadFile | None, File()] = None,
) -> ResumeAnalysis:
    if resume_pdf:
        data = resume_pdf.file.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise HTTPException(413, "The PDF must be smaller than 5 MB")
        resume_text = read_pdf(data)
    if not resume_text or not resume_text.strip():
        raise HTTPException(400, "Send resume_text, or a PDF that contains text (not a scan)")

    try:
        return analyzer.analyze(resume_text, job_description)
    except analyzer.AnalysisError as error:
        raise HTTPException(502, str(error))
