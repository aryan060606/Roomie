
from app import db
from app.models.user import utc_now


class PropertyApplication(db.Model):
    __tablename__ = "property_applications"

    id = db.Column(db.Integer, primary_key=True)

    property_id = db.Column(
        db.Integer,
        db.ForeignKey("properties.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    tenant_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    message = db.Column(db.Text, nullable=True)

    status = db.Column(
        db.String(20),
        default="Pending",
        nullable=False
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
        db.UniqueConstraint(
            "property_id",
            "tenant_id",
            name="uq_property_application_tenant"
        ),
    )

    def __repr__(self):
        return f"<PropertyApplication {self.id}>"
