
from app import db
from app.models.user import utc_now


class Report(db.Model):
    __tablename__ = "reports"

    id = db.Column(db.Integer, primary_key=True)

    reporter_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

   
    reported_user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )

   
    property_id = db.Column(
        db.Integer,
        db.ForeignKey("properties.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )

    
    report_type = db.Column(
        db.String(50),
        nullable=False
    )

    subject = db.Column(
        db.String(200),
        nullable=False
    )

    description = db.Column(
        db.Text,
        nullable=False
    )

    
    priority = db.Column(
        db.String(20),
        default="Medium",
        nullable=False
    )

    
    status = db.Column(
        db.String(20),
        default="Pending",
        nullable=False,
        index=True
    )

   
    admin_notes = db.Column(db.Text, nullable=True)

    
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
        return f"<Report {self.id}>"
