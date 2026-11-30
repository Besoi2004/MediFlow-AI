"""Bảng của trợ lý: hội thoại, tin nhắn, cảnh báo, RAG."""
import pytest
import sqlalchemy as sa
from sqlalchemy.exc import IntegrityError

from app.models import Conversation


def test_agent_tables_and_vector_extension(db):
    names = set(sa.inspect(db.get_bind()).get_table_names())
    assert {"conversations", "chat_messages", "alerts", "prep_chunks"} <= names
    assert db.scalar(sa.text("select 1 from pg_extension where extname = 'vector'")) == 1


def test_conversation_needs_an_owner(db):
    db.add(Conversation())
    with pytest.raises(IntegrityError):
        db.commit()
