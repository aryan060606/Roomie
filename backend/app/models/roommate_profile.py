
from app import db
from app.models.user import utc_now


class RoommateProfile(db.Model):
    __tablename__ = "roommate_profiles"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True
    )

    age = db.Column(db.Integer, nullable=True)
    location = db.Column(db.String(150), nullable=True)
    occupation = db.Column(db.String(100), nullable=True)
    course = db.Column(db.String(150), nullable=True)

    monthly_budget = db.Column(
        db.Numeric(10, 2),
        nullable=True
    )

    bio = db.Column(db.Text, nullable=True)

    preferred_environment = db.Column(db.String(150), nullable=True)
    lifestyle = db.Column(db.String(50), nullable=True)
    move_in_preference = db.Column(db.String(100), nullable=True)
    smoking_preference = db.Column(db.String(50), nullable=True)
    food_preference = db.Column(db.String(50), nullable=True)

    interests = db.Column(db.JSON, nullable=True)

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
        return f"<RoommateProfile {self.user_id}>"
