"""RAG trên tài liệu hướng dẫn chuẩn bị (mô phỏng): chia chunk theo mục, seed, tìm theo cosine."""
import re
from dataclasses import dataclass
from pathlib import Path

from langchain_core.embeddings import Embeddings
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models import PrepChunk

DATA_DIR = Path(__file__).resolve().parents[2] / "data"
_SECTION = re.compile(r"^## +(.+?)\s*$", re.MULTILINE)
_TITLE = re.compile(r"^# +(.+?)\s*$", re.MULTILINE)


@dataclass(frozen=True)
class Chunk:
    source: str
    title: str
    content: str


def chunk_markdown(source: str, text: str) -> list[Chunk]:
    """Mỗi mục `## ` là một chunk; phần mở đầu trước mục đầu tiên là một chunk nếu có nội dung."""
    sections = list(_SECTION.finditer(text))
    intro = text[:sections[0].start()] if sections else text
    chunks = []
    title = _TITLE.search(intro)
    body = _TITLE.sub("", intro, count=1).strip()
    if body:
        chunks.append(Chunk(source, title[1] if title else source, intro.strip()))
    for i, m in enumerate(sections):
        end = sections[i + 1].start() if i + 1 < len(sections) else len(text)
        content = text[m.start():end].strip().removeprefix("## ").strip()
        chunks.append(Chunk(source, m[1], content))
    return chunks


def seed_prep_docs(db: Session, embeddings: Embeddings, docs_dir: Path = DATA_DIR / "prep_docs") -> int:
    """Xóa hết rồi nạp lại toàn bộ chunk (chạy lại nhiều lần được). Trả về số chunk."""
    chunks = [c for f in sorted(docs_dir.glob("*.md")) for c in chunk_markdown(f.name, f.read_text(encoding="utf-8"))]
    vectors = embeddings.embed_documents([c.content for c in chunks]) if chunks else []
    db.execute(delete(PrepChunk))
    db.add_all(PrepChunk(source=c.source, title=c.title, content=c.content, embedding=v)
               for c, v in zip(chunks, vectors, strict=True))
    db.commit()
    return len(chunks)


def search_prep_docs(db: Session, embeddings: Embeddings, query: str, k: int = 3) -> list[PrepChunk]:
    vector = embeddings.embed_query(query)
    return list(db.scalars(select(PrepChunk).order_by(PrepChunk.embedding.cosine_distance(vector)).limit(k)))
