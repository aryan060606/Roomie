
from alembic import op
import sqlalchemy as sa


revision = '9f8449126843'
down_revision = '6778e2d34694'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.add_column(
            sa.Column(
                'email_verification_token',
                sa.String(length=64),
                nullable=True
            )
        )
        batch_op.add_column(
            sa.Column(
                'email_verification_expires_at',
                sa.DateTime(),
                nullable=True
            )
        )
        batch_op.create_unique_constraint(
            'uq_users_email_verification_token',
            ['email_verification_token']
        )


def downgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.drop_constraint(
            'uq_users_email_verification_token',
            type_='unique'
        )
        batch_op.drop_column('email_verification_expires_at')
        batch_op.drop_column('email_verification_token')
