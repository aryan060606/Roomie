
from app import db
from app.models.user import utc_now


class Conversation(db.Model):
    __tablename__ = "conversations"

    id = db.Column(db.Integer, primary_key=True)

    participant_one_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    participant_two_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    property_id = db.Column(
        db.Integer,
        db.ForeignKey("properties.id", ondelete="SET NULL"),
        nullable=True,
        index=True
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

    __table_args__ = (
        db.CheckConstraint(
            "participant_one_id != participant_two_id",
            name="check_different_participants"
        ),
    )

    def __repr__(self):
        return f"<Conversation {self.id}>"
