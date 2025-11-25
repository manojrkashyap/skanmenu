"""rename logo_url to logo

Revision ID: f4faa10e2dd5
Revises: 1f54752471f6
Create Date: 2025-11-23 08:45:18.812906

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'f4faa10e2dd5'
down_revision = '1f54752471f6'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Rename logo_url column to logo
    op.alter_column('restaurants', 'logo_url', new_column_name='logo')


def downgrade() -> None:
    # Rename logo column back to logo_url
    op.alter_column('restaurants', 'logo', new_column_name='logo_url')
