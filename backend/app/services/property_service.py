
from datetime import date
from decimal import Decimal, InvalidOperation
from urllib.parse import urlsplit

from app import db
from app.models.user import User
from app.models.property import Property
from app.models.property_amenity import PropertyAmenity
from app.models.property_image import PropertyImage
from app.models.saved_property import SavedProperty
from app.models.property_application import PropertyApplication
from app.services.activity_service import log_activity
from app.models.conversation import Conversation

def create_property(owner_id, property_data):
    owner = User.query.filter_by(id=owner_id).first()

    if not owner:
        return {"success": False, "message": "Owner not found."}, 404

    if owner.role != "owner":
        return {"success": False, "message": "Only property owners can create listings."}, 403

    required_fields = ["title", "property_type", "rent"]

    for field in required_fields:
        if field not in property_data or property_data[field] in [None, ""]:
            return {"success": False, "message": f"{field} is required."}, 400

    allowed_fields = {
        "title", "property_type", "description",
        "gender_preference", "address", "city",
        "state", "pincode", "rent", "deposit",
        "bedrooms", "bathrooms", "area_sqft",
        "available_from"
    }

    try:
        rent = Decimal(str(property_data["rent"]))

        if not rent.is_finite() or rent <= 0:
            raise ValueError

        deposit = Decimal(str(property_data.get("deposit", 0)))

        if not deposit.is_finite() or deposit < 0:
            raise ValueError

        property_data = {
            key: value
            for key, value in property_data.items()
            if key in allowed_fields
        }

        property_data["rent"] = rent
        property_data["deposit"] = deposit

        if property_data.get("available_from"):
            property_data["available_from"] = date.fromisoformat(
                property_data["available_from"]
            )

        new_property = Property(
            owner_id=owner_id,
            **property_data,
            listing_status="Draft",
            approval_status="Pending"
        )

        db.session.add(new_property)
        db.session.commit()

        log_activity(
            user_id=owner_id,
            activity_type="property_created",
            title="Property Listing Created",
            description=(
                f"You created a property listing: {new_property.title} "
                f"(Property ID: {new_property.id})."
            )
        )

        return {
            "success": True,
            "message": "Property created successfully.",
            "property_id": new_property.id
        }, 201

    except (ValueError, TypeError, InvalidOperation):
        db.session.rollback()
        return {"success": False, "message": "Invalid property data."}, 400

    except Exception:
        db.session.rollback()
        raise



def get_owner_properties(owner_id):
    owner = User.query.filter_by(id=owner_id).first()

    if not owner:
        return {"success": False, "message": "Owner not found."}, 404

    if owner.role != "owner":
        return {"success": False, "message": "Only property owners can view their listings."}, 403

    properties = Property.query.filter_by(
        owner_id=owner_id
    ).order_by(Property.created_at.desc()).all()

    property_list = []

    for property in properties:
        primary_image = PropertyImage.query.filter_by(
            property_id=property.id,
            is_primary=True
        ).first()

        property_list.append({
            "id": property.id,
            "title": property.title,
            "property_type": property.property_type,
            "city": property.city,
            "state": property.state,
            "rent": float(property.rent),
            "deposit": float(property.deposit),
            "bedrooms": property.bedrooms,
            "bathrooms": property.bathrooms,
            "listing_status": property.listing_status,
            "approval_status": property.approval_status,
            "primary_image": (
                primary_image.image_url if primary_image else None
            ),
            "created_at": property.created_at.isoformat()
        })

    return {
        "success": True,
        "total": len(property_list),
        "properties": property_list
    }, 200

def get_property_details(property_id, user_id=None):
    property = Property.query.filter_by(id=property_id).first()

    if not property:
        return {"success": False, "message": "Property not found."}, 404

    if user_id is not None:
        user = User.query.filter_by(id=user_id).first()

        if not user:
            return {"success": False, "message": "User not found."}, 404

        if user.role == "owner":
            if property.owner_id != user.id:
                return {"success": False, "message": "You cannot access this property."}, 403

        elif not (
            property.listing_status == "Published"
            and property.approval_status == "Approved"
        ):
            return {"success": False, "message": "Property is not available."}, 404

    else:
        if not (
            property.listing_status == "Published"
            and property.approval_status == "Approved"
        ):
            return {"success": False, "message": "Property is not available."}, 404

    return {
        "success": True,
        "property": {
            "id": property.id,
            "owner_id": property.owner_id,
            "title": property.title,
            "property_type": property.property_type,
            "description": property.description,
            "gender_preference": property.gender_preference,
            "address": property.address,
            "city": property.city,
            "state": property.state,
            "pincode": property.pincode,
            "rent": float(property.rent),
            "deposit": float(property.deposit),
            "bedrooms": property.bedrooms,
            "bathrooms": property.bathrooms,
            "area_sqft": (
                float(property.area_sqft)
                if property.area_sqft is not None else None
            ),
            "available_from": (
                property.available_from.isoformat()
                if property.available_from else None
            ),
            "listing_status": property.listing_status,
            "approval_status": property.approval_status,
            "created_at": property.created_at.isoformat()
        }
    }, 200


def update_property(owner_id, property_id, property_data):
    property_obj = Property.query.filter_by(
        id=property_id
    ).first()

    if not property_obj:
        return {"success": False, "message": "Property not found."}, 404

    if property_obj.owner_id != owner_id:
        return {"success": False, "message": "You cannot update this property."}, 403

    if not isinstance(property_data, dict) or not property_data:
        return {
            "success": False,
            "message": "A non-empty property update object is required."
        }, 400

    allowed_fields = {
        "title", "property_type", "description",
        "gender_preference", "address", "city",
        "state", "pincode", "rent", "deposit",
        "bedrooms", "bathrooms", "area_sqft",
        "available_from"
    }

    update_data = {
        key: value
        for key, value in property_data.items()
        if key in allowed_fields
    }

    if not update_data:
        return {
            "success": False,
            "message": "No valid property fields provided for update."
        }, 400

    required_string_fields = {
        "title": 150,
        "property_type": 50,
        "gender_preference": 20
    }

    optional_string_fields = {
        "description": None,
        "address": 255,
        "city": 100,
        "state": 100,
        "pincode": 6,
        "bedrooms": 10,
        "bathrooms": 10
    }

    try:
        for field, max_length in required_string_fields.items():
            if field in update_data:
                value = update_data[field]

                if not isinstance(value, str) or not value.strip():
                    raise ValueError

                value = value.strip()

                if len(value) > max_length:
                    raise ValueError

                update_data[field] = value

        for field, max_length in optional_string_fields.items():
            if field in update_data:
                value = update_data[field]

                if value is None:
                    continue

                if not isinstance(value, str):
                    raise ValueError

                value = value.strip()

                if max_length is not None and len(value) > max_length:
                    raise ValueError

                update_data[field] = value or None

        for field in ["rent", "deposit", "area_sqft"]:
            if field in update_data:
                value = update_data[field]

                if value is None:
                    if field in ["rent", "deposit"]:
                        raise ValueError
                    continue

                value = Decimal(str(value))

                if not value.is_finite():
                    raise ValueError

                if field == "rent" and value <= 0:
                    raise ValueError

                if field in ["deposit", "area_sqft"] and value < 0:
                    raise ValueError

                if value > Decimal("99999999.99"):
                    raise ValueError

                update_data[field] = value

        if "available_from" in update_data:
            value = update_data["available_from"]

            if value is not None:
                if not isinstance(value, str) or not value.strip():
                    raise ValueError

                update_data["available_from"] = date.fromisoformat(
                    value.strip()
                )

        for key, value in update_data.items():
            setattr(property_obj, key, value)

        property_obj.approval_status = "Pending"
        property_obj.listing_status = "Draft"

        db.session.commit()

        log_activity(
            user_id=owner_id,
            activity_type="property_updated",
            title="Property Listing Updated",
            description=(
                f"You updated the property listing: {property_obj.title} "
                f"(Property ID: {property_obj.id}). Admin approval is required again."
            )
        )

        return {
            "success": True,
            "message": "Property updated successfully. Admin approval is required again."
        }, 200

    except (ValueError, TypeError, InvalidOperation):
        db.session.rollback()
        return {"success": False, "message": "Invalid property data."}, 400

    except Exception:
        db.session.rollback()
        raise


def delete_property(owner_id, property_id):
    property = Property.query.filter_by(
        id=property_id
    ).first()

    if not property:
        return {"success": False, "message": "Property not found."}, 404

    if property.owner_id != owner_id:
        return {"success": False, "message": "You cannot delete this property."}, 403

    try:
        deleted_property_title = property.title

        db.session.delete(property)
        db.session.commit()

        log_activity(
            user_id=owner_id,
            activity_type="property_deleted",
            title="Property Listing Deleted",
            description=(
                f"You deleted the property listing: {deleted_property_title} "
                f"(Property ID: {property_id})."
            )
        )

        return {"success": True, "message": "Property deleted successfully."}, 200

    except Exception:
        db.session.rollback()
        raise


def add_property_amenities(owner_id, property_id, amenities):
    property = Property.query.filter_by(
        id=property_id
    ).first()

    if not property:
        return {"success": False, "message": "Property not found."}, 404

    if property.owner_id != owner_id:
        return {"success": False, "message": "You cannot modify amenities for this property."}, 403

    if not isinstance(amenities, list) or not amenities:
        return {"success": False, "message": "A non-empty amenities list is required."}, 400

    try:
        existing_amenities = {
            item.amenity_name.lower()
            for item in PropertyAmenity.query.filter_by(
                property_id=property_id
            ).all()
        }

        added_count = 0

        for amenity in amenities:
            if not isinstance(amenity, str):
                continue

            amenity = amenity.strip()

            if not amenity or len(amenity) > 100:
                continue

            if amenity.lower() in existing_amenities:
                continue

            new_amenity = PropertyAmenity(
                property_id=property_id,
                amenity_name=amenity
            )

            db.session.add(new_amenity)
            existing_amenities.add(amenity.lower())
            added_count += 1

        if added_count == 0:
            return {
                "success": False,
                "message": "No new valid amenities to add."
            }, 400

        db.session.commit()

        return {
            "success": True,
            "message": "Amenities added successfully.",
            "added_count": added_count
        }, 201

    except Exception:
        db.session.rollback()
        raise


def get_property_amenities(property_id):
    property = Property.query.filter_by(
        id=property_id
    ).first()

    if not property:
        return {"success": False, "message": "Property not found."}, 404

    amenities = PropertyAmenity.query.filter_by(
        property_id=property_id
    ).order_by(PropertyAmenity.id.asc()).all()

    return {
        "success": True,
        "property_id": property_id,
        "total": len(amenities),
        "amenities": [
            {
                "id": amenity.id,
                "amenity_name": amenity.amenity_name
            }
            for amenity in amenities
        ]
    }, 200


def delete_property_amenity(owner_id, property_id, amenity_id):
    property = Property.query.filter_by(
        id=property_id
    ).first()

    if not property:
        return {"success": False, "message": "Property not found."}, 404

    if property.owner_id != owner_id:
        return {"success": False, "message": "You cannot modify amenities for this property."}, 403

    amenity = PropertyAmenity.query.filter_by(
        id=amenity_id,
        property_id=property_id
    ).first()

    if not amenity:
        return {"success": False, "message": "Amenity not found."}, 404

    try:
        db.session.delete(amenity)
        db.session.commit()

        return {"success": True, "message": "Amenity deleted successfully."}, 200

    except Exception:
        db.session.rollback()
        raise


def update_property_amenities(owner_id, property_id, amenities):
    property_obj = Property.query.filter_by(
        id=property_id,
        owner_id=owner_id
    ).first()

    if not property_obj:
        return {"success": False, "message": "Property not found or access denied."}, 404

    if not isinstance(amenities, list) or not amenities:
        return {"success": False, "message": "A valid amenities list is required."}, 400

    cleaned_amenities = []
    seen = set()

    for amenity in amenities:
        if not isinstance(amenity, str):
            continue

        amenity = amenity.strip()

        if not amenity or len(amenity) > 100:
            continue

        normalized = amenity.casefold()

        if normalized not in seen:
            seen.add(normalized)
            cleaned_amenities.append(amenity)

    if not cleaned_amenities:
        return {"success": False, "message": "At least one valid amenity is required."}, 400

    try:
        PropertyAmenity.query.filter_by(
            property_id=property_id
        ).delete()

        for amenity in cleaned_amenities:
            db.session.add(
                PropertyAmenity(
                    property_id=property_id,
                    amenity_name=amenity
                )
            )

        db.session.commit()

        return {
            "success": True,
            "message": "Property amenities updated successfully.",
            "amenities": cleaned_amenities
        }, 200

    except Exception:
        db.session.rollback()
        raise


def add_property_image(owner_id, property_id, image_url):
    property_obj = Property.query.filter_by(
        id=property_id
    ).first()

    if not property_obj:
        return {"success": False, "message": "Property not found."}, 404

    if property_obj.owner_id != owner_id:
        return {"success": False, "message": "You cannot add images to this property."}, 403

    if not isinstance(image_url, str):
        return {"success": False, "message": "A valid image URL is required."}, 400

    image_url = image_url.strip()

    if not image_url or len(image_url) > 500:
        return {"success": False, "message": "Image URL must contain between 1 and 500 characters."}, 400

    parsed_url = urlsplit(image_url)

    if parsed_url.scheme not in ["http", "https"] or not parsed_url.netloc:
        return {"success": False, "message": "Image URL must be a valid HTTP or HTTPS URL."}, 400

    try:
        existing_primary_image = PropertyImage.query.filter_by(
            property_id=property_id,
            is_primary=True
        ).first()

        new_image = PropertyImage(
            property_id=property_id,
            image_url=image_url,
            is_primary=existing_primary_image is None
        )

        db.session.add(new_image)
        db.session.commit()

        return {
            "success": True,
            "message": "Property image added successfully.",
            "image": {
                "id": new_image.id,
                "image_url": new_image.image_url,
                "is_primary": new_image.is_primary,
                "created_at": (
                    new_image.created_at.isoformat()
                    if new_image.created_at else None
                )
            }
        }, 201

    except Exception:
        db.session.rollback()
        raise


def add_uploaded_property_image(owner_id, property_id, image_path):
    property_obj = Property.query.filter_by(
        id=property_id
    ).first()

    if not property_obj:
        return {"success": False, "message": "Property not found."}, 404

    if property_obj.owner_id != owner_id:
        return {
            "success": False,
            "message": "You cannot add images to this property."
        }, 403

    if not isinstance(image_path, str):
        return {
            "success": False,
            "message": "A valid image path is required."
        }, 400

    image_path = image_path.strip()

    if (
        not image_path.startswith("/uploads/properties/")
        or len(image_path) > 500
        or ".." in image_path
    ):
        return {
            "success": False,
            "message": "Invalid uploaded image path."
        }, 400

    try:
        existing_primary_image = PropertyImage.query.filter_by(
            property_id=property_id,
            is_primary=True
        ).first()

        new_image = PropertyImage(
            property_id=property_id,
            image_url=image_path,
            is_primary=existing_primary_image is None
        )

        db.session.add(new_image)
        db.session.commit()

        return {
            "success": True,
            "message": "Property image uploaded successfully.",
            "image": {
                "id": new_image.id,
                "image_url": new_image.image_url,
                "is_primary": new_image.is_primary,
                "created_at": (
                    new_image.created_at.isoformat()
                    if new_image.created_at else None
                )
            }
        }, 201

    except Exception:
        db.session.rollback()
        raise


def get_property_images(property_id):
    property_obj = Property.query.filter_by(
        id=property_id
    ).first()

    if not property_obj:
        return {"success": False, "message": "Property not found."}, 404

    images = PropertyImage.query.filter_by(
        property_id=property_id
    ).order_by(
        PropertyImage.is_primary.desc(),
        PropertyImage.id.asc()
    ).all()

    image_list = []

    for image in images:
        image_list.append({
            "id": image.id,
            "image_url": image.image_url,
            "is_primary": image.is_primary,
            "created_at": (
                image.created_at.isoformat()
                if image.created_at else None
            )
        })

    return {
        "success": True,
        "property_id": property_id,
        "total": len(image_list),
        "images": image_list
    }, 200


def delete_property_image(owner_id, property_id, image_id):
    property_obj = Property.query.filter_by(
        id=property_id
    ).first()

    if not property_obj:
        return {"success": False, "message": "Property not found."}, 404

    if property_obj.owner_id != owner_id:
        return {"success": False, "message": "You cannot delete images from this property."}, 403

    image = PropertyImage.query.filter_by(
        id=image_id,
        property_id=property_id
    ).first()

    if not image:
        return {"success": False, "message": "Property image not found."}, 404

    try:
        was_primary = image.is_primary

        db.session.delete(image)
        db.session.flush()

        if was_primary:
            next_image = PropertyImage.query.filter_by(
                property_id=property_id
            ).order_by(PropertyImage.id.asc()).first()

            if next_image:
                next_image.is_primary = True

        db.session.commit()

        return {"success": True, "message": "Property image deleted successfully."}, 200

    except Exception:
        db.session.rollback()
        raise


def set_primary_property_image(owner_id, property_id, image_id):
    property_obj = Property.query.filter_by(
        id=property_id
    ).first()

    if not property_obj:
        return {"success": False, "message": "Property not found."}, 404

    if property_obj.owner_id != owner_id:
        return {"success": False, "message": "You cannot modify images for this property."}, 403

    image = PropertyImage.query.filter_by(
        id=image_id,
        property_id=property_id
    ).first()

    if not image:
        return {"success": False, "message": "Property image not found."}, 404

    try:
        PropertyImage.query.filter_by(
            property_id=property_id
        ).update({
            PropertyImage.is_primary: False
        })

        image.is_primary = True

        db.session.commit()

        return {
            "success": True,
            "message": "Primary property image updated successfully.",
            "image_id": image.id
        }, 200

    except Exception:
        db.session.rollback()
        raise

def unsave_property(tenant_id, property_id):
    tenant = User.query.filter_by(id=tenant_id).first()

    if not tenant:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if tenant.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can remove saved properties."
        }, 403

    saved_property = SavedProperty.query.filter_by(
        tenant_id=tenant_id,
        property_id=property_id
    ).first()

    if not saved_property:
        return {
            "success": False,
            "message": "Saved property not found."
        }, 404

    try:
        property_obj = Property.query.filter_by(id=property_id).first()
        property_title = (
            property_obj.title
            if property_obj else f"Property {property_id}"
        )

        db.session.delete(saved_property)
        db.session.commit()

        log_activity(
            user_id=tenant_id,
            activity_type="property_unsaved",
            title="Saved Property Removed",
            description=(
                f"You removed {property_title} (Property ID: {property_id}) "
                "from your saved properties."
            )
        )

        return {
            "success": True,
            "message": "Property removed from saved properties."
        }, 200

    except Exception:
        db.session.rollback()
        raise


def get_saved_properties(tenant_id):
    tenant = User.query.filter_by(id=tenant_id).first()

    if not tenant:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if tenant.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can view saved properties."
        }, 403

    saved_properties = SavedProperty.query.filter_by(
        tenant_id=tenant_id
    ).order_by(
        SavedProperty.created_at.desc()
    ).all()

    property_list = []

    for saved_item in saved_properties:
        property_obj = Property.query.filter_by(
            id=saved_item.property_id,
            listing_status="Published",
            approval_status="Approved"
        ).first()

        if not property_obj:
            continue

        primary_image = PropertyImage.query.filter_by(
            property_id=property_obj.id,
            is_primary=True
        ).first()

        amenities = PropertyAmenity.query.filter_by(
            property_id=property_obj.id
        ).order_by(PropertyAmenity.id.asc()).all()

        property_list.append({
            "saved_property_id": saved_item.id,
            "saved_at": saved_item.created_at.isoformat(),
            "id": property_obj.id,
            "title": property_obj.title,
            "property_type": property_obj.property_type,
            "description": property_obj.description,
            "city": property_obj.city,
            "state": property_obj.state,
            "rent": float(property_obj.rent),
            "deposit": float(property_obj.deposit),
            "bedrooms": property_obj.bedrooms,
            "bathrooms": property_obj.bathrooms,
            "primary_image": (
                primary_image.image_url if primary_image else None
            ),
            "amenities": [
                amenity.amenity_name for amenity in amenities
            ]
        })

    return {
        "success": True,
        "total": len(property_list),
        "saved_properties": property_list
    }, 200


def create_property_application(tenant_id, property_id, message=None):
    tenant = User.query.get(tenant_id)

    if not tenant:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if tenant.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can apply for properties."
        }, 403

    property_obj = Property.query.get(property_id)

    if not property_obj:
        return {
            "success": False,
            "message": "Property not found."
        }, 404

    if property_obj.owner_id == tenant_id:
        return {
            "success": False,
            "message": "You cannot apply for your own property."
        }, 403

    if (
        property_obj.listing_status != "Published"
        or property_obj.approval_status != "Approved"
    ):
        return {
            "success": False,
            "message": "This property is not available for applications."
        }, 400

    existing_application = PropertyApplication.query.filter_by(
        property_id=property_id,
        tenant_id=tenant_id
    ).first()

    if existing_application:
        return {
            "success": False,
            "message": "You have already applied for this property."
        }, 409

    if message is not None:
        if not isinstance(message, str):
            return {
                "success": False,
                "message": "Application message must be a string."
            }, 400

        message = message.strip()

        if len(message) > 2000:
            return {
                "success": False,
                "message": "Application message cannot exceed 2000 characters."
            }, 400

        if not message:
            message = None

    application = PropertyApplication(
        property_id=property_id,
        tenant_id=tenant_id,
        message=message,
        status="Pending"
    )

    try:
        db.session.add(application)
        db.session.commit()

        log_activity(
            user_id=tenant_id,
            activity_type="application_submitted",
            title="Property Application Submitted",
            description=(
                f"You applied for {property_obj.title} "
                f"(Property ID: {property_id})."
            )
        )

        return {
            "success": True,
            "message": "Property application submitted successfully.",
            "application": {
                "id": application.id,
                "property_id": application.property_id,
                "tenant_id": application.tenant_id,
                "message": application.message,
                "status": application.status,
                "created_at": (
                    application.created_at.isoformat()
                    if application.created_at else None
                )
            }
        }, 201

    except Exception:
        db.session.rollback()
        raise


def get_tenant_applications(tenant_id):
    tenant = User.query.get(tenant_id)

    if not tenant:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if tenant.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can view their applications."
        }, 403

    applications = (
        PropertyApplication.query
        .filter_by(tenant_id=tenant_id)
        .order_by(PropertyApplication.created_at.desc())
        .all()
    )

    application_list = []

    for application in applications:
        property_obj = Property.query.get(application.property_id)

        application_list.append({
            "id": application.id,
            "property_id": application.property_id,
            "property_title": property_obj.title if property_obj else None,
            "property_city": property_obj.city if property_obj else None,
            "property_state": property_obj.state if property_obj else None,
            "property_rent": str(property_obj.rent) if property_obj else None,
            "message": application.message,
            "status": application.status,
            "created_at": (
                application.created_at.isoformat()
                if application.created_at else None
            ),
            "updated_at": (
                application.updated_at.isoformat()
                if application.updated_at else None
            )
        })

    return {
        "success": True,
        "total": len(application_list),
        "applications": application_list
    }, 200


def get_property_applications(owner_id, property_id):
    owner = User.query.get(owner_id)

    if not owner:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if owner.role != "owner":
        return {
            "success": False,
            "message": "Only property owners can view applications."
        }, 403

    property_obj = Property.query.get(property_id)

    if not property_obj:
        return {
            "success": False,
            "message": "Property not found."
        }, 404

    if property_obj.owner_id != owner_id:
        return {
            "success": False,
            "message": "You are not authorized to view applications for this property."
        }, 403

    applications = (
        PropertyApplication.query
        .filter_by(property_id=property_id)
        .order_by(PropertyApplication.created_at.desc())
        .all()
    )

    application_list = []

    for application in applications:
        tenant = User.query.get(application.tenant_id)

        application_list.append({
            "id": application.id,
            "property_id": property_id,
            "tenant_id": application.tenant_id,
            "tenant_name": tenant.full_name if tenant else None,
            "tenant_email": tenant.email if tenant else None,
            "message": application.message,
            "status": application.status,
            "created_at": (
                application.created_at.isoformat()
                if application.created_at else None
            ),
            "updated_at": (
                application.updated_at.isoformat()
                if application.updated_at else None
            )
        })

    return {
        "success": True,
        "property_id": property_id,
        "property_title": property_obj.title,
        "total": len(application_list),
        "applications": application_list
    }, 200


def update_application_status(owner_id, application_id, status):
    owner = User.query.get(owner_id)

    if not owner:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if owner.role != "owner":
        return {
            "success": False,
            "message": "Only property owners can update application status."
        }, 403

    if not isinstance(status, str):
        return {
            "success": False,
            "message": "Status must be a string."
        }, 400

    status = status.strip().capitalize()

    if status not in ["Accepted", "Rejected"]:
        return {
            "success": False,
            "message": "Status must be either Accepted or Rejected."
        }, 400

    application = PropertyApplication.query.get(application_id)

    if not application:
        return {
            "success": False,
            "message": "Application not found."
        }, 404

    property_obj = Property.query.get(application.property_id)

    if not property_obj:
        return {
            "success": False,
            "message": "Property not found."
        }, 404

    if property_obj.owner_id != owner_id:
        return {
            "success": False,
            "message": "You are not authorized to update this application."
        }, 403

    if application.status != "Pending":
        return {
            "success": False,
            "message": "This application has already been processed."
        }, 409

    try:
        application.status = status
        db.session.commit()

        log_activity(
            user_id=owner_id,
            activity_type="application_status_updated",
            title="Application Status Updated",
            description=(
                f"You {status.lower()} an application for {property_obj.title} "
                f"(Application ID: {application.id})."
            )
        )

        log_activity(
            user_id=application.tenant_id,
            activity_type="application_status_updated",
            title=f"Your Application Was {status}",
            description=(
                f"Your application for {property_obj.title} "
                f"(Application ID: {application.id}) was {status.lower()}."
            )
        )

        return {
            "success": True,
            "message": f"Application {status.lower()} successfully.",
            "application": {
                "id": application.id,
                "property_id": application.property_id,
                "tenant_id": application.tenant_id,
                "status": application.status,
                "updated_at": (
                    application.updated_at.isoformat()
                    if application.updated_at else None
                )
            }
        }, 200

    except Exception:
        db.session.rollback()
        raise

def browse_properties(filters=None):
    filters = filters or {}

    query = Property.query.filter(
        Property.listing_status == "Published",
        Property.approval_status == "Approved"
    )

    search = filters.get("search", "").strip()

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            db.or_(
                Property.title.ilike(search_term),
                Property.city.ilike(search_term),
                Property.state.ilike(search_term)
            )
        )

    city = filters.get("city")
    if city:
        query = query.filter(Property.city.ilike(f"%{city.strip()}%"))

    state = filters.get("state")
    if state:
        query = query.filter(Property.state.ilike(f"%{state.strip()}%"))

    property_type = filters.get("property_type")
    if property_type:
        query = query.filter(
            Property.property_type.ilike(property_type.strip())
        )

    gender_preference = filters.get("gender_preference")
    if gender_preference:
        query = query.filter(
            Property.gender_preference.ilike(
                gender_preference.strip()
            )
        )

    min_rent = filters.get("min_rent")
    max_rent = filters.get("max_rent")

    try:
        if min_rent not in [None, ""]:
            min_rent = Decimal(str(min_rent))
            if not min_rent.is_finite() or min_rent < 0:
                raise ValueError
            query = query.filter(Property.rent >= min_rent)

        if max_rent not in [None, ""]:
            max_rent = Decimal(str(max_rent))
            if not max_rent.is_finite() or max_rent < 0:
                raise ValueError
            query = query.filter(Property.rent <= max_rent)

        if (
            min_rent not in [None, ""]
            and max_rent not in [None, ""]
            and min_rent > max_rent
        ):
            raise ValueError

        bedrooms = filters.get("bedrooms")
        if bedrooms:
            query = query.filter(Property.bedrooms == str(bedrooms).strip())

        sort_by = filters.get("sort_by", "newest")

        if sort_by == "oldest":
            query = query.order_by(Property.created_at.asc())
        elif sort_by == "rent_low":
            query = query.order_by(Property.rent.asc())
        elif sort_by == "rent_high":
            query = query.order_by(Property.rent.desc())
        elif sort_by == "newest":
            query = query.order_by(Property.created_at.desc())
        else:
            return {
                "success": False,
                "message": "Invalid sorting option."
            }, 400

        page = int(filters.get("page", 1))
        per_page = int(filters.get("per_page", 10))

        if page < 1 or per_page < 1 or per_page > 50:
            raise ValueError

    except (ValueError, TypeError, InvalidOperation):
        return {
            "success": False,
            "message": "Invalid filter, sorting, or pagination values."
        }, 400

    pagination = query.paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )

    property_list = []

    for property_obj in pagination.items:
        primary_image = PropertyImage.query.filter_by(
            property_id=property_obj.id,
            is_primary=True
        ).first()

        amenities = PropertyAmenity.query.filter_by(
            property_id=property_obj.id
        ).order_by(PropertyAmenity.id.asc()).all()

        property_list.append({
            "id": property_obj.id,
            "title": property_obj.title,
            "property_type": property_obj.property_type,
            "description": property_obj.description,
            "gender_preference": property_obj.gender_preference,
            "city": property_obj.city,
            "state": property_obj.state,
            "rent": float(property_obj.rent),
            "deposit": float(property_obj.deposit),
            "bedrooms": property_obj.bedrooms,
            "bathrooms": property_obj.bathrooms,
            "area_sqft": (
                float(property_obj.area_sqft)
                if property_obj.area_sqft is not None else None
            ),
            "available_from": (
                property_obj.available_from.isoformat()
                if property_obj.available_from else None
            ),
            "primary_image": (
                primary_image.image_url if primary_image else None
            ),
            "amenities": [
                amenity.amenity_name for amenity in amenities
            ],
            "created_at": property_obj.created_at.isoformat()
        })

    return {
        "success": True,
        "total": pagination.total,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total_pages": pagination.pages,
        "properties": property_list
    }, 200


def save_property(tenant_id, property_id):
    tenant = User.query.filter_by(id=tenant_id).first()

    if not tenant:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if tenant.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can save properties."
        }, 403

    property_obj = Property.query.filter_by(
        id=property_id
    ).first()

    if not property_obj:
        return {
            "success": False,
            "message": "Property not found."
        }, 404

    if not (
        property_obj.listing_status == "Published"
        and property_obj.approval_status == "Approved"
    ):
        return {
            "success": False,
            "message": "This property is not available for saving."
        }, 404

    existing_saved_property = SavedProperty.query.filter_by(
        tenant_id=tenant_id,
        property_id=property_id
    ).first()

    if existing_saved_property:
        return {
            "success": False,
            "message": "Property is already saved."
        }, 409

    try:
        saved_property = SavedProperty(
            tenant_id=tenant_id,
            property_id=property_id
        )

        db.session.add(saved_property)
        db.session.commit()

        log_activity(
            user_id=tenant_id,
            activity_type="property_saved",
            title="Property Saved",
            description=(
                f"You saved the property: {property_obj.title} "
                f"(Property ID: {property_id})."
            )
        )

        return {
            "success": True,
            "message": "Property saved successfully.",
            "saved_property_id": saved_property.id,
            "property_id": property_id
        }, 201

    except Exception:
        db.session.rollback()
        raise

def get_tenant_application_details(tenant_id, application_id):
    tenant = User.query.filter_by(id=tenant_id).first()

    if not tenant:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if tenant.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can view their application details."
        }, 403

    application = PropertyApplication.query.filter_by(
        id=application_id,
        tenant_id=tenant_id
    ).first()

    if not application:
        return {
            "success": False,
            "message": "Application not found."
        }, 404

    property_obj = Property.query.filter_by(
        id=application.property_id
    ).first()

    if not property_obj:
        return {
            "success": False,
            "message": "Associated property not found."
        }, 404

    owner = User.query.filter_by(
        id=property_obj.owner_id,
        role="owner"
    ).first()

    images = PropertyImage.query.filter_by(
        property_id=property_obj.id
    ).order_by(
        PropertyImage.is_primary.desc(),
        PropertyImage.id.asc()
    ).all()

    amenities = PropertyAmenity.query.filter_by(
        property_id=property_obj.id
    ).order_by(PropertyAmenity.id.asc()).all()

    return {
        "success": True,
        "application": {
            "id": application.id,
            "property_id": application.property_id,
            "tenant_id": application.tenant_id,
            "message": application.message,
            "status": application.status,
            "created_at": (
                application.created_at.isoformat()
                if application.created_at else None
            ),
            "updated_at": (
                application.updated_at.isoformat()
                if application.updated_at else None
            )
        },
        "property": {
            "id": property_obj.id,
            "title": property_obj.title,
            "property_type": property_obj.property_type,
            "description": property_obj.description,
            "gender_preference": property_obj.gender_preference,
            "address": property_obj.address,
            "city": property_obj.city,
            "state": property_obj.state,
            "pincode": property_obj.pincode,
            "rent": float(property_obj.rent),
            "deposit": float(property_obj.deposit),
            "bedrooms": property_obj.bedrooms,
            "bathrooms": property_obj.bathrooms,
            "area_sqft": (
                float(property_obj.area_sqft)
                if property_obj.area_sqft is not None else None
            ),
            "available_from": (
                property_obj.available_from.isoformat()
                if property_obj.available_from else None
            ),
            "images": [
                {
                    "id": image.id,
                    "image_url": image.image_url,
                    "is_primary": image.is_primary
                }
                for image in images
            ],
            "amenities": [
                amenity.amenity_name
                for amenity in amenities
            ]
        },
        "owner": {
            "full_name": owner.full_name if owner else None
        }
    }, 200

def get_owner_dashboard(owner_id):
    owner = User.query.filter_by(
        id=owner_id,
        role="owner"
    ).first()

    if not owner:
        return {
            "success": False,
            "message": "Owner not found."
        }, 404

    properties = Property.query.filter_by(
        owner_id=owner_id
    ).order_by(
        Property.created_at.desc()
    ).all()

    total_properties = len(properties)

    active_listings = Property.query.filter_by(
        owner_id=owner_id,
        listing_status="Published",
        approval_status="Approved"
    ).count()

    owner_applications = (
        PropertyApplication.query
        .join(
            Property,
            PropertyApplication.property_id == Property.id
        )
        .filter(Property.owner_id == owner_id)
    )

    total_applications = owner_applications.count()

    pending_applications = owner_applications.filter(
        PropertyApplication.status == "Pending"
    ).count()

    total_enquiries = Conversation.query.filter(
        db.or_(
            Conversation.participant_one_id == owner_id,
            Conversation.participant_two_id == owner_id
        )
    ).count()

    recent_application_records = (
        db.session.query(
            PropertyApplication,
            Property,
            User
        )
        .join(
            Property,
            PropertyApplication.property_id == Property.id
        )
        .join(
            User,
            PropertyApplication.tenant_id == User.id
        )
        .filter(Property.owner_id == owner_id)
        .order_by(PropertyApplication.created_at.desc())
        .limit(5)
        .all()
    )

    recent_applications = []

    for application, property_obj, tenant in recent_application_records:
        recent_applications.append({
            "id": application.id,
            "property_id": property_obj.id,
            "property_title": property_obj.title,
            "tenant_id": tenant.id,
            "tenant_name": tenant.full_name,
            "status": application.status,
            "created_at": (
                application.created_at.isoformat()
                if application.created_at else None
            )
        })

    recent_properties = []

    for property_obj in properties[:5]:
        primary_image = PropertyImage.query.filter_by(
            property_id=property_obj.id,
            is_primary=True
        ).first()

        recent_properties.append({
            "id": property_obj.id,
            "title": property_obj.title,
            "property_type": property_obj.property_type,
            "city": property_obj.city,
            "state": property_obj.state,
            "rent": float(property_obj.rent),
            "bedrooms": property_obj.bedrooms,
            "bathrooms": property_obj.bathrooms,
            "listing_status": property_obj.listing_status,
            "approval_status": property_obj.approval_status,
            "primary_image": (
                primary_image.image_url if primary_image else None
            ),
            "created_at": (
                property_obj.created_at.isoformat()
                if property_obj.created_at else None
            )
        })

    return {
        "success": True,
        "stats": {
            "total_properties": total_properties,
            "active_listings": active_listings,
            "total_applications": total_applications,
            "pending_applications": pending_applications,
            "total_enquiries": total_enquiries
        },
        "recent_properties": recent_properties,
        "recent_applications": recent_applications
    }, 200
