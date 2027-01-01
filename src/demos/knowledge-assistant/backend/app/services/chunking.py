import re


def chunk_text(text: str, max_words: int = 150, overlap: int = 30) -> list[str]:
    """Packs whole sentences into chunks. The overlap repeats the last sentences of a
    chunk at the start of the next one, so an idea on the border is not cut in half."""
    sentences = [s for s in re.split(r"(?<=[.!?])\s+", " ".join(text.split())) if s]
    chunks: list[str] = []
    current: list[str] = []

    for sentence in sentences:
        if current and _words(current) + _words([sentence]) > max_words:
            chunks.append(" ".join(current))
            current = _tail(current, overlap)
        current.append(sentence)

    if current:
        chunks.append(" ".join(current))
    return chunks


def _words(sentences: list[str]) -> int:
    return sum(len(s.split()) for s in sentences)


def _tail(sentences: list[str], max_words: int) -> list[str]:
    """The last sentences that fit in max_words."""
    tail: list[str] = []
    for sentence in reversed(sentences):
        if _words(tail) + _words([sentence]) > max_words:
            break
        tail.insert(0, sentence)
    return tail
