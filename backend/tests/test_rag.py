"""Chia chunk, seed và tìm tài liệu chuẩn bị; đọc chữ từ message của Gemini."""
from langchain_core.embeddings import DeterministicFakeEmbedding
from langchain_core.messages import AIMessage
from sqlalchemy import select

from app.agent.llm import message_text
from app.agent.rag import chunk_markdown, search_prep_docs, seed_prep_docs
from app.models import PrepChunk

EMB = DeterministicFakeEmbedding(size=768)
DOC = "# Nhịn ăn (mô phỏng)\nGiới thiệu ngắn.\n## Có được uống nước không\nĐược uống nước lọc.\n## Cà phê\nKhông uống cà phê.\n"


def test_chunk_markdown_by_heading():
    chunks = chunk_markdown("nhin-an.md", DOC)
    assert [c.title for c in chunks] == ["Nhịn ăn (mô phỏng)", "Có được uống nước không", "Cà phê"]
    assert "Được uống nước lọc." in chunks[1].content and chunks[1].source == "nhin-an.md"


def test_chunk_markdown_skips_empty_intro():
    chunks = chunk_markdown("a.md", "# Tiêu đề\n\n## Mục 1\nNội dung.\n")
    assert [c.title for c in chunks] == ["Mục 1"]


def test_seed_and_search(db):
    n = seed_prep_docs(db, EMB)
    assert n >= 5 and seed_prep_docs(db, EMB) == n  # chạy lại không nhân đôi
    target = db.scalars(select(PrepChunk)).first()
    hits = search_prep_docs(db, EMB, target.content, k=3)
    assert hits[0].id == target.id and len(hits) == 3


def test_message_text_handles_gemini_parts():
    assert message_text(AIMessage(content=[{"type": "text", "text": "Chào "}, {"type": "text", "text": "bạn", "extras": {}}])) == "Chào bạn"
    assert message_text(AIMessage(content="Xin chào")) == "Xin chào"
