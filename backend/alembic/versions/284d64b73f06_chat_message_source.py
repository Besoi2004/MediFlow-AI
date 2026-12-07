"""chat message source

Revision ID: 284d64b73f06
Revises: 784abeaff134
Create Date: 2026-12-07 21:58:54.690684

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '284d64b73f06'
down_revision: Union[str, Sequence[str], None] = '784abeaff134'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('chat_messages', sa.Column('source', sa.Enum('chat', 'quick', name='chat_source', native_enum=False, create_constraint=True, length=20), server_default='chat', nullable=False))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('chat_messages', 'source')
