"""12 small exercises. Replace each `raise NotImplementedError`, then run: uv run pytest"""

from collections.abc import Callable, Iterator


def full_name(first: str, last: str) -> str:
    """1. f-strings: ("Ada", "Lovelace") -> "Ada Lovelace"."""
    raise NotImplementedError


def evens(numbers: list[int]) -> list[int]:
    """2. List comprehension: keep the even numbers."""
    raise NotImplementedError


def unique_sorted(items: list[str]) -> list[str]:
    """3. Sets: remove duplicates, return them in alphabetical order."""
    raise NotImplementedError


def word_count(text: str) -> dict[str, int]:
    """4. Dictionaries: count each lower-case word. "a B a" -> {"a": 2, "b": 1}."""
    raise NotImplementedError


def min_max(numbers: list[int]) -> tuple[int, int]:
    """5. Tuples: return (smallest, largest)."""
    raise NotImplementedError


def last_three(items: list[int]) -> list[int]:
    """6. Slicing: the last three items."""
    raise NotImplementedError


def grade(score: int) -> str:
    """7. Conditions: 80+ -> "A", 60+ -> "B", anything else -> "C"."""
    raise NotImplementedError


def safe_divide(a: float, b: float) -> float | None:
    """8. Exceptions: return None when b is zero (catch ZeroDivisionError)."""
    raise NotImplementedError


def by_salary(employees: list[dict]) -> list[dict]:
    """9. Lambda: sort by "salary", highest first."""
    raise NotImplementedError


class Counter:
    """10. Classes: Counter().increment() adds 1 to .value and returns the new value."""

    def __init__(self) -> None:
        raise NotImplementedError

    def increment(self) -> int:
        raise NotImplementedError


def countdown(start: int) -> Iterator[int]:
    """11. Generators: yield start, start - 1, ... down to 1."""
    raise NotImplementedError


def shout(func: Callable[..., str]) -> Callable[..., str]:
    """12. Decorators: the wrapped function's result comes back in UPPER CASE."""
    raise NotImplementedError
