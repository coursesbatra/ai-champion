import argparse
import json
from pathlib import Path


def load_employees(path: Path) -> list[dict]:
    """Read the JSON file. `with` closes the file for us, even if an error happens."""
    with path.open(encoding="utf-8") as file:
        return json.load(file)


def build_report(employees: list[dict], department: str) -> dict:
    # Same idea as employees.filter(e => e.department === department)
    team = [e for e in employees if e["department"].lower() == department.lower()]
    if not team:
        raise ValueError(f"No employees found in department: {department}")

    average = sum(e["salary"] for e in team) / len(team)
    return {
        "department": team[0]["department"],
        "headcount": len(team),
        "average_salary": round(average, 2),
        "employees": sorted(e["name"] for e in team),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Salary report for one department")
    parser.add_argument("department")
    parser.add_argument("--input", type=Path, default=Path("employees.json"))
    parser.add_argument("--output", type=Path, default=Path("report.json"))
    args = parser.parse_args()

    try:
        report = build_report(load_employees(args.input), args.department)
    except (FileNotFoundError, ValueError) as error:
        raise SystemExit(f"Error: {error}")

    args.output.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Saved {args.output}: {report['headcount']} people, average {report['average_salary']}")


if __name__ == "__main__":  # True only when you run this file, not when you import it
    main()
