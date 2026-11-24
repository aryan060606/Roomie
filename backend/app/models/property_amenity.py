
from app import db


class PropertyAmenity(db.Model):
    __tablename__ = "property_amenities"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    property_id = db.Column(
        db.Integer,
        db.ForeignKey("properties.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    amenity_name = db.Column(
        db.String(100),
        nullable=False
    )

    __table_args__ = (
        db.UniqueConstraint(
            "property_id",
            "amenity_name",
            name="uq_property_amenity"
        ),
    )

    def __repr__(self):
        return f"<PropertyAmenity {self.amenity_name}>"
