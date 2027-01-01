import numpy as np

import search


def test_knowledge_base_has_50_questions():
    assert len(set(search.QUESTIONS)) == 50


def test_cosine_similarity():
    assert search.cosine_similarity(np.array([1, 0]), np.array([2, 0])) == 1
    assert search.cosine_similarity(np.array([1, 0]), np.array([0, 5])) == 0


def test_meaning_beats_shared_words():
    vectors = search.embed(search.QUESTIONS)
    _, best = search.semantic_search("my page is slow", vectors, top_k=1)[0]
    assert best == "How do I make a website load faster?"
