from io import BytesIO

from pypdf import PdfReader
from pypdf.errors import PyPdfError


class InvalidPdf(Exception):
    pass


def read_pages(data: bytes) -> list[str]:
    """One string per page, so every chunk can remember its page number."""
    try:
        pages = [page.extract_text().strip() for page in PdfReader(BytesIO(data)).pages]
    except PyPdfError as error:
        raise InvalidPdf("This file is not a readable PDF") from error
    if not any(pages):
        raise InvalidPdf("No text found. A scanned PDF needs OCR first.")
    return pages
