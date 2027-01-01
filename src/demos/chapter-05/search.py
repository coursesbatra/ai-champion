import json
import re
from pathlib import Path

import numpy as np
from fastembed import TextEmbedding

MODEL_NAME = "BAAI/bge-small-en-v1.5"  # free, from Hugging Face, runs on your computer
QUESTIONS: list[str] = json.loads(Path(__file__).with_name("questions.json").read_text(encoding="utf-8"))

model = TextEmbedding(MODEL_NAME)  # the first run downloads the model


def embed(texts: list[str]) -> np.ndarray:
    """One row per text, 384 numbers per row."""
    return np.array(list(model.embed(texts)))


def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    """1 = same direction (same meaning), 0 = unrelated."""
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))


def semantic_search(query: str, vectors: np.ndarray, top_k: int = 3) -> list[tuple[float, str]]:
    query_vector = embed([query])[0]
    scores = [cosine_similarity(query_vector, vector) for vector in vectors]
    return sorted(zip(scores, QUESTIONS), reverse=True)[:top_k]


def words(text: str) -> set[str]:
    return set(re.findall(r"[a-z]+", text.lower()))


def keyword_search(query: str, top_k: int = 3) -> list[tuple[float, str]]:
    """The old way: count the words that both texts share."""
    scores = [float(len(words(query) & words(question))) for question in QUESTIONS]
    return sorted(zip(scores, QUESTIONS), reverse=True)[:top_k]


def main() -> None:
    vectors = embed(QUESTIONS)
    print(f"{vectors.shape[0]} questions, {vectors.shape[1]} numbers each")
    while query := input("\nSearch (Enter to quit): ").strip():
        for name, results in (("SEMANTIC", semantic_search(query, vectors)), ("KEYWORD", keyword_search(query))):
            print(f"\n{name}")
            for score, question in results:
                print(f"  {score:.2f}  {question}")


if __name__ == "__main__":
    main()
