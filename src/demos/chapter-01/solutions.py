from collections.abc import Callable, Iterator
from functools import wraps


def full_name(first: str, last: str) -> str:
    return f"{first} {last}"


def evens(numbers: list[int]) -> list[int]:
    return [n for n in numbers if n % 2 == 0]


def unique_sorted(items: list[str]) -> list[str]:
    return sorted(set(items))


def word_count(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts


def min_max(numbers: list[int]) -> tuple[int, int]:
    return min(numbers), max(numbers)


def last_three(items: list[int]) -> list[int]:
    return items[-3:]


def grade(score: int) -> str:
    if score >= 80:
        return "A"
    elif score >= 60:
        return "B"
    return "C"


def safe_divide(a: float, b: float) -> float | None:
    try:
        return a / b
    except ZeroDivisionError:
        return None


def by_salary(employees: list[dict]) -> list[dict]:
    return sorted(employees, key=lambda e: e["salary"], reverse=True)


class Counter:
    def __init__(self) -> None:
        self.value = 0

    def increment(self) -> int:
        self.value += 1
        return self.value


def countdown(start: int) -> Iterator[int]:
    while start > 0:
        yield start
        start -= 1


def shout(func: Callable[..., str]) -> Callable[..., str]:
    @wraps(func)  # keeps the original function's name and docstring
    def wrapper(*args, **kwargs) -> str:
        return func(*args, **kwargs).upper()

    return wrapper
