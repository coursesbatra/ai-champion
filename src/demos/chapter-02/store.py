from models import Employee, EmployeeIn


class EmployeeStore:
    """Keeps employees in memory. In chapter 6 you meet a real database."""

    def __init__(self) -> None:
        self._items: dict[int, Employee] = {}
        self._next_id = 1

    def list(self, department: str | None = None) -> list[Employee]:
        items = self._items.values()
        return [e for e in items if department is None or e.department == department]

    def get(self, employee_id: int) -> Employee | None:
        return self._items.get(employee_id)

    def create(self, data: EmployeeIn) -> Employee:
        employee = Employee(id=self._next_id, **data.model_dump())
        self._items[employee.id] = employee
        self._next_id += 1
        return employee

    def update(self, employee_id: int, data: EmployeeIn) -> Employee | None:
        if employee_id not in self._items:
            return None
        self._items[employee_id] = Employee(id=employee_id, **data.model_dump())
        return self._items[employee_id]

    def delete(self, employee_id: int) -> bool:
        return self._items.pop(employee_id, None) is not None


store = EmployeeStore()


def get_store() -> EmployeeStore:
    """A dependency: tests can swap it for a fresh store."""
    return store
