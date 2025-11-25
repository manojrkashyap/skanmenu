"""add_full_name_to_users

Revision ID: c8228247c951
Revises: d421848cce56
Create Date: 2025-11-25 21:37:49.483892

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'c8228247c951'
down_revision = 'd421848cce56'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add full_name column to users table
    op.add_column('users', sa.Column('full_name', sa.String(length=255), nullable=True))


def downgrade() -> None:
    # Remove full_name column from users table
    op.drop_column('users', 'full_name')
