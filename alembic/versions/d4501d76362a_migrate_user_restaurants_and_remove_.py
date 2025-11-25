"""migrate_user_restaurants_and_remove_restaurant_id

Revision ID: d4501d76362a
Revises: 240153de987b
Create Date: 2025-11-23 09:52:46.717242

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'd4501d76362a'
down_revision = '240153de987b'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Step 1: Migrate existing data from users.restaurant_id to restaurant_users table
    # Insert into restaurant_users for all users that have a restaurant_id
    op.execute("""
        INSERT INTO restaurant_users (restaurant_id, user_id, created_at)
        SELECT restaurant_id, id, created_at
        FROM users
        WHERE restaurant_id IS NOT NULL
    """)

    # Step 2: Drop the foreign key constraint first
    op.drop_constraint('users_restaurant_id_fkey', 'users', type_='foreignkey')

    # Step 3: Drop the index
    op.drop_index('ix_users_restaurant_id', table_name='users')

    # Step 4: Drop the restaurant_id column
    op.drop_column('users', 'restaurant_id')


def downgrade() -> None:
    # Step 1: Add restaurant_id column back
    op.add_column('users', sa.Column('restaurant_id', postgresql.UUID(as_uuid=True), nullable=True))

    # Step 2: Recreate the index
    op.create_index('ix_users_restaurant_id', 'users', ['restaurant_id'])

    # Step 3: Recreate the foreign key constraint
    op.create_foreign_key('users_restaurant_id_fkey', 'users', 'restaurants', ['restaurant_id'], ['id'], ondelete='CASCADE')

    # Step 4: Migrate data back from restaurant_users to users.restaurant_id
    # Note: This only works if each user has at most one restaurant assignment
    op.execute("""
        UPDATE users
        SET restaurant_id = ru.restaurant_id
        FROM (
            SELECT DISTINCT ON (user_id) user_id, restaurant_id
            FROM restaurant_users
            ORDER BY user_id, created_at ASC
        ) AS ru
        WHERE users.id = ru.user_id
    """)
