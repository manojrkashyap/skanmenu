"""create_restaurant_users_table

Revision ID: 240153de987b
Revises: f4faa10e2dd5
Create Date: 2025-11-23 09:51:41.571944

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '240153de987b'
down_revision = 'f4faa10e2dd5'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create restaurant_users junction table
    op.create_table(
        'restaurant_users',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('restaurant_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['restaurant_id'], ['restaurants.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.UniqueConstraint('restaurant_id', 'user_id', name='uq_restaurant_user'),
    )

    # Create indexes for better query performance
    op.create_index('ix_restaurant_users_restaurant_id', 'restaurant_users', ['restaurant_id'])
    op.create_index('ix_restaurant_users_user_id', 'restaurant_users', ['user_id'])


def downgrade() -> None:
    # Drop indexes
    op.drop_index('ix_restaurant_users_user_id', table_name='restaurant_users')
    op.drop_index('ix_restaurant_users_restaurant_id', table_name='restaurant_users')

    # Drop table
    op.drop_table('restaurant_users')
