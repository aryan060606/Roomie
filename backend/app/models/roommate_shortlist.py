
from app import db
from app.models.user import utc_now


class RoommateShortlist(db.Model):
    __tablename__ = "roommate_shortlists"

    id = db.Column(db.Integer, primary_key=True)

    tenant_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    roommate_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    created_at = db.Column(
        db.DateTime,
        default=utc_now,
        nullable=False
    )

    __table_args__ = (
        db.UniqueConstraint(
            "tenant_id",
            "roommate_id",
            name="unique_roommate_shortlist"
        ),
        db.CheckConstraint(
            "tenant_id != roommate_id",
            name="check_different_users"
        ),
    )

    def __repr__(self):
        return f"<RoommateShortlist {self.id}>"
