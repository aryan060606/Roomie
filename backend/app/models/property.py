
from app import db
from app.models.user import utc_now


class Property(db.Model):
    __tablename__ = "properties"

    id = db.Column(db.Integer, primary_key=True)

    owner_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Basic Information
    title = db.Column(db.String(150), nullable=False)
    property_type = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text, nullable=True)

    gender_preference = db.Column(
        db.String(20),
        default="Any",
        nullable=False
    )

    # Location Details
    address = db.Column(db.String(255), nullable=True)
    city = db.Column(db.String(100), nullable=True)
    state = db.Column(db.String(100), nullable=True)
    pincode = db.Column(db.String(6), nullable=True)

    # Rent Details
    rent = db.Column(db.Numeric(10, 2), nullable=False)
    deposit = db.Column(
        db.Numeric(10, 2),
        default=0,
        nullable=False
    )

    # Property Specifications
    bedrooms = db.Column(db.String(10), nullable=True)
    bathrooms = db.Column(db.String(10), nullable=True)
    area_sqft = db.Column(db.Numeric(10, 2), nullable=True)
    available_from = db.Column(db.Date, nullable=True)

    # Owner Listing Status
    listing_status = db.Column(
        db.String(20),
        default="Draft",
        nullable=False
    )

    # Admin Approval Status
    approval_status = db.Column(
        db.String(20),
        default="Pending",
        nullable=False,
        index=True
    )

    # Timestamps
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
        return f"<Property {self.title}>"
