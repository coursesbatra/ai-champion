"""Writes two small PDFs to samples/. Run: uv run python -m scripts.make_sample_pdfs"""

from pathlib import Path

from fpdf import FPDF

DOCUMENTS = {
    "Employee Handbook": [
        "Annual leave. Every full-time employee receives 24 days of paid annual leave per year. Up to 5 unused "
        "days can be carried over to the next year and must be used before 31 March. Request leave in the HR "
        "portal at least two weeks before the first day.",
        "Remote work. Employees can work from home up to three days per week after the probation period of "
        "three months. The company pays a one-time home office budget of 400 euros for a desk, chair or screen.",
        "IT security. Passwords must have at least 14 characters. Report a lost laptop to the IT help desk "
        "within one hour by calling extension 4357. Error code VPN-809 means the VPN certificate has expired: "
        "renew it in the self-service portal.",
    ],
    "HR Salary Bands": [
        "Salary bands, confidential. Engineers at level 3 earn between 70000 and 90000 euros per year. "
        "Engineers at level 4 earn between 90000 and 115000 euros per year. Bands are reviewed every January.",
    ],
}


def main() -> None:
    folder = Path("samples")
    folder.mkdir(exist_ok=True)
    for title, pages in DOCUMENTS.items():
        pdf = FPDF()
        pdf.set_font("Helvetica", size=12)
        for text in pages:
            pdf.add_page()
            pdf.multi_cell(0, 8, text)
        pdf.output(str(folder / f"{title}.pdf"))
    print(f"Created {len(DOCUMENTS)} PDFs in {folder}/")


if __name__ == "__main__":
    main()
