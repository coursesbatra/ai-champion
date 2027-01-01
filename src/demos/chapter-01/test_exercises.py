import exercises as ex


def test_full_name():
    assert ex.full_name("Ada", "Lovelace") == "Ada Lovelace"


def test_evens():
    assert ex.evens([1, 2, 3, 4]) == [2, 4]


def test_unique_sorted():
    assert ex.unique_sorted(["b", "a", "b"]) == ["a", "b"]


def test_word_count():
    assert ex.word_count("a B a") == {"a": 2, "b": 1}


def test_min_max():
    assert ex.min_max([3, 1, 2]) == (1, 3)


def test_last_three():
    assert ex.last_three([1, 2, 3, 4, 5]) == [3, 4, 5]


def test_grade():
    assert [ex.grade(s) for s in (80, 60, 59)] == ["A", "B", "C"]


def test_safe_divide():
    assert ex.safe_divide(6, 3) == 2
    assert ex.safe_divide(1, 0) is None


def test_by_salary():
    people = [{"salary": 1}, {"salary": 3}, {"salary": 2}]
    assert [p["salary"] for p in ex.by_salary(people)] == [3, 2, 1]


def test_counter():
    counter = ex.Counter()
    counter.increment()
    assert counter.increment() == 2
    assert counter.value == 2


def test_countdown():
    assert list(ex.countdown(3)) == [3, 2, 1]


def test_shout():
    @ex.shout
    def greet(name: str) -> str:
        return f"hi {name}"

    assert greet("sam") == "HI SAM"
