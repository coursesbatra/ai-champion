from app.services.chunking import chunk_text


def test_short_text_is_one_chunk():
    assert chunk_text("One sentence. Two sentences.") == ["One sentence. Two sentences."]


def test_chunks_overlap_and_stay_small():
    text = " ".join(f"This is sentence number {n}." for n in range(20))
    chunks = chunk_text(text, max_words=20, overlap=5)
    assert all(len(chunk.split()) <= 20 for chunk in chunks)
    assert chunks[1].startswith(chunks[0].split(". ")[-1])
