
from app import db
from app.models.user import utc_now


class TenantProfile(db.Model):
    __tablename__ = "tenant_profiles"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    phone = db.Column(
        db.String(20),
        nullable=True
    )

    gender = db.Column(
        db.String(20),
        nullable=True
    )

    occupation = db.Column(
        db.String(100),
        nullable=True
    )

    bio = db.Column(
        db.Text,
        nullable=True
    )

    budget_min = db.Column(
        db.Numeric(10, 2),
        nullable=True
    )

    budget_max = db.Column(
        db.Numeric(10, 2),
        nullable=True
    )

    preferred_location = db.Column(
        db.String(255),
        nullable=True
    )

    move_in_date = db.Column(
        db.Date,
        nullable=True
    )

    profile_image_url = db.Column(
        db.String(500),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime,
        default=utc_now,
        nullable=False
    )

    updated_at = db.Column(
        db.DateTime,
        default=utc_now,
        onupdate=utc_now,
        nullable=False
    )

    def __repr__(self):
        return f"<TenantProfile user_id={self.user_id}>"
