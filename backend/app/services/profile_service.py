
from datetime import date
from decimal import Decimal, InvalidOperation

from app import db
from app.models.user import User
from app.models.tenant_profile import TenantProfile
from app.models.owner_profile import OwnerProfile
from app.models.roommate_profile import RoommateProfile


def get_user_profile(user_id):
    user = User.query.filter_by(id=user_id).first()

    if not user:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if user.role == "admin":
        return {
            "success": True,
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role,
                "is_active": user.is_active,
                "email_verified": user.email_verified,
                "created_at": (
                    user.created_at.isoformat()
                    if user.created_at else None
                ),
                "updated_at": (
                    user.updated_at.isoformat()
                    if user.updated_at else None
                )
            },
            "profile": {}
        }, 200

    profile = None

    if user.role == "tenant":
        profile = TenantProfile.query.filter_by(user_id=user.id).first()

    elif user.role == "owner":
        profile = OwnerProfile.query.filter_by(user_id=user.id).first()

    if not profile:
        return {
            "success": False,
            "message": "Profile not found."
        }, 404

    profile_data = {
        column.name: getattr(profile, column.name)
        for column in profile.__table__.columns
        if column.name not in ["id", "user_id", "created_at", "updated_at"]
    }

    for key, value in profile_data.items():
        if isinstance(value, (date, Decimal)):
            profile_data[key] = (
                value.isoformat()
                if isinstance(value, date)
                else float(value)
            )

    return {
        "success": True,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role
        },
        "profile": profile_data
    }, 200

def update_user_profile(user_id, profile_data):
    user = User.query.filter_by(id=user_id).first()

    if not user:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if user.role == "admin":
        allowed_fields = {"full_name"}

        try:
            for key, value in profile_data.items():
                if key not in allowed_fields:
                    continue

                if not isinstance(value, str):
                    return {
                        "success": False,
                        "message": "Full name must be a valid string."
                    }, 400

                value = value.strip()

                if not value or len(value) > 100:
                    return {
                        "success": False,
                        "message": "Full name must contain 1 to 100 characters."
                    }, 400

                user.full_name = value

            db.session.commit()

            return {
                "success": True,
                "message": "Admin profile updated successfully.",
                "user": {
                    "id": user.id,
                    "full_name": user.full_name,
                    "email": user.email,
                    "role": user.role,
                    "is_active": user.is_active,
                    "email_verified": user.email_verified,
                    "created_at": (
                        user.created_at.isoformat()
                        if user.created_at else None
                    ),
                    "updated_at": (
                        user.updated_at.isoformat()
                        if user.updated_at else None
                    )
                }
            }, 200

        except Exception:
            db.session.rollback()
            raise

    if user.role == "tenant":
        profile = TenantProfile.query.filter_by(user_id=user.id).first()
        allowed_fields = {
            "phone", "gender", "occupation", "bio",
            "budget_min", "budget_max", "preferred_location",
            "move_in_date", "profile_image_url"
        }

    elif user.role == "owner":
        profile = OwnerProfile.query.filter_by(user_id=user.id).first()
        allowed_fields = {
            "phone", "business_name", "bio", "address",
            "city", "state", "profile_image_url"
        }

    else:
        return {
            "success": False,
            "message": "Invalid user role."
        }, 400

    if not profile:
        return {
            "success": False,
            "message": "Profile not found."
        }, 404

    try:
        for key, value in profile_data.items():
            if key not in allowed_fields:
                continue

            if key == "phone" and value is not None:
                if (
                    not isinstance(value, str)
                    or not value.isdigit()
                    or not 7 <= len(value) <= 15
                ):
                    return {
                        "success": False,
                        "message": "Phone number must contain 7 to 15 digits."
                    }, 400

            if key in ["budget_min", "budget_max"] and value is not None:
                if isinstance(value, bool):
                    raise ValueError

                amount = Decimal(str(value))

                if not amount.is_finite() or amount < 0:
                    return {
                        "success": False,
                        "message": "Budget cannot be negative or invalid."
                    }, 400

                value = amount

            if key == "move_in_date" and value is not None:
                if not isinstance(value, str):
                    raise ValueError

                value = date.fromisoformat(value)

            setattr(profile, key, value)

        if user.role == "tenant":
            if (
                profile.budget_min is not None
                and profile.budget_max is not None
                and profile.budget_min > profile.budget_max
            ):
                db.session.rollback()
                return {
                    "success": False,
                    "message": "Minimum budget cannot exceed maximum budget."
                }, 400

        db.session.commit()

        return {
            "success": True,
            "message": "Profile updated successfully."
        }, 200

    except (ValueError, TypeError, InvalidOperation):
        db.session.rollback()
        return {
            "success": False,
            "message": "Invalid profile data."
        }, 400

    except Exception:
        db.session.rollback()
        raise

def validate_roommate_profile_data(profile_data):
    allowed_fields = {
        "age",
        "location",
        "occupation",
        "course",
        "monthly_budget",
        "bio",
        "preferred_environment",
        "lifestyle",
        "move_in_preference",
        "smoking_preference",
        "food_preference",
        "interests"
    }

    string_limits = {
        "location": 150,
        "occupation": 100,
        "course": 150,
        "preferred_environment": 150,
        "lifestyle": 50,
        "move_in_preference": 100,
        "smoking_preference": 50,
        "food_preference": 50
    }

    validated_data = {}

    for key, value in profile_data.items():
        if key not in allowed_fields:
            return None, f"Invalid profile field: {key}."

        if key == "age":
            if value is None:
                validated_data[key] = None
                continue

            if isinstance(value, bool) or not isinstance(value, int) or not 18 <= value <= 100:
                return None, "Age must be a number between 18 and 100."

            validated_data[key] = value

        elif key == "monthly_budget":
            if value is None:
                validated_data[key] = None
                continue

            if isinstance(value, bool):
                return None, "Monthly budget must be a valid non-negative number."

            try:
                amount = Decimal(str(value))
            except (InvalidOperation, ValueError, TypeError):
                return None, "Monthly budget must be a valid non-negative number."

            if not amount.is_finite() or amount < 0:
                return None, "Monthly budget cannot be negative or invalid."

            validated_data[key] = amount

        elif key in string_limits or key == "bio":
            if value is None:
                validated_data[key] = None
                continue

            if not isinstance(value, str):
                return None, f"{key} must be a string."

            value = value.strip()

            if key in string_limits and len(value) > string_limits[key]:
                return None, f"{key} cannot exceed {string_limits[key]} characters."

            validated_data[key] = value or None

        elif key == "interests":
            if value is None:
                validated_data[key] = None
                continue

            if not isinstance(value, list):
                return None, "Interests must be provided as a list."

            if not all(isinstance(item, str) for item in value):
                return None, "Every interest must be a string."

            interests = [item.strip() for item in value if item.strip()]
            validated_data[key] = list(dict.fromkeys(interests))

    return validated_data, None


def serialize_roommate_profile(profile):
    profile_data = {
        column.name: getattr(profile, column.name)
        for column in profile.__table__.columns
        if column.name not in ["id", "user_id"]
    }

    for key, value in profile_data.items():
        if isinstance(value, Decimal):
            profile_data[key] = float(value)
        elif hasattr(value, "isoformat"):
            profile_data[key] = value.isoformat()

    return profile_data


def create_roommate_profile(user_id, profile_data):
    user = User.query.filter_by(id=user_id).first()

    if not user:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if user.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can create roommate profiles."
        }, 403

    existing_profile = RoommateProfile.query.filter_by(user_id=user.id).first()

    if existing_profile:
        return {
            "success": False,
            "message": "Roommate profile already exists."
        }, 409

    validated_data, error = validate_roommate_profile_data(profile_data)

    if error:
        return {
            "success": False,
            "message": error
        }, 400

    try:
        profile = RoommateProfile(
            user_id=user.id,
            **validated_data
        )

        db.session.add(profile)
        db.session.commit()

        return {
            "success": True,
            "message": "Roommate profile created successfully.",
            "profile": serialize_roommate_profile(profile)
        }, 201

    except Exception:
        db.session.rollback()
        raise


def get_roommate_profile(user_id):
    user = User.query.filter_by(id=user_id).first()

    if not user:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if user.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can access roommate profiles."
        }, 403

    profile = RoommateProfile.query.filter_by(user_id=user.id).first()

    if not profile:
        return {
            "success": False,
            "message": "Roommate profile not found."
        }, 404

    return {
        "success": True,
        "profile": serialize_roommate_profile(profile)
    }, 200


def update_roommate_profile(user_id, profile_data):
    user = User.query.filter_by(id=user_id).first()

    if not user:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    if user.role != "tenant":
        return {
            "success": False,
            "message": "Only tenants can update roommate profiles."
        }, 403

    profile = RoommateProfile.query.filter_by(user_id=user.id).first()

    if not profile:
        return {
            "success": False,
            "message": "Roommate profile not found. Create your profile first."
        }, 404

    validated_data, error = validate_roommate_profile_data(profile_data)

    if error:
        return {
            "success": False,
            "message": error
        }, 400

    try:
        for key, value in validated_data.items():
            setattr(profile, key, value)

        db.session.commit()

        return {
            "success": True,
            "message": "Roommate profile updated successfully.",
            "profile": serialize_roommate_profile(profile)
        }, 200

    except Exception:
        db.session.rollback()
        raise
