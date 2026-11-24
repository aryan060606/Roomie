
from decimal import Decimal, InvalidOperation

from sqlalchemy import or_

from app import db
from app.models.user import User
from app.models.roommate_profile import RoommateProfile
from app.models.roommate_shortlist import RoommateShortlist


def validate_tenant(user_id):
    user = User.query.filter_by(id=user_id).first()

    if not user:
        return None, {
            "success": False,
            "message": "User not found."
        }, 404

    if user.role != "tenant":
        return None, {
            "success": False,
            "message": "Only tenants can use roommate discovery."
        }, 403

    return user, None, None


def serialize_roommate_profile(profile, user):
    return {
        "user_id": user.id,
        "full_name": user.full_name,
        "profile": {
            "age": profile.age,
            "location": profile.location,
            "occupation": profile.occupation,
            "course": profile.course,
            "monthly_budget": float(profile.monthly_budget) if profile.monthly_budget is not None else None,
            "bio": profile.bio,
            "preferred_environment": profile.preferred_environment,
            "lifestyle": profile.lifestyle,
            "move_in_preference": profile.move_in_preference,
            "smoking_preference": profile.smoking_preference,
            "food_preference": profile.food_preference,
            "interests": profile.interests,
            "created_at": profile.created_at.isoformat() if profile.created_at else None,
            "updated_at": profile.updated_at.isoformat() if profile.updated_at else None
        }
    }


def browse_roommates(user_id, filters=None):
    user, error, status_code = validate_tenant(user_id)

    if error:
        return error, status_code

    filters = filters or {}

    try:
        query = (
            db.session.query(RoommateProfile, User)
            .join(User, RoommateProfile.user_id == User.id)
            .filter(
                User.role == "tenant",
                User.id != user.id
            )
        )

        location = filters.get("location")
        search = filters.get("search")
        occupation = filters.get("occupation")
        lifestyle = filters.get("lifestyle")
        food_preference = filters.get("food_preference")
        smoking_preference = filters.get("smoking_preference")

        for key, value in {
            "location": location,
            "search": search,
            "occupation": occupation,
            "lifestyle": lifestyle,
            "food_preference": food_preference,
            "smoking_preference": smoking_preference
        }.items():
            if value is not None and not isinstance(value, str):
                return {
                    "success": False,
                    "message": f"{key} must be a string."
                }, 400

        if location and location.strip():
            query = query.filter(
                RoommateProfile.location.ilike(f"%{location.strip()}%")
            )

        if search and search.strip():
            search_term = f"%{search.strip()}%"

            query = query.filter(
                or_(
                    User.full_name.ilike(search_term),
                    RoommateProfile.location.ilike(search_term),
                    RoommateProfile.occupation.ilike(search_term),
                    RoommateProfile.course.ilike(search_term)
                )
            )

        if occupation and occupation.strip():
            query = query.filter(
                RoommateProfile.occupation.ilike(f"%{occupation.strip()}%")
            )

        if lifestyle and lifestyle.strip():
            query = query.filter(
                RoommateProfile.lifestyle.ilike(f"%{lifestyle.strip()}%")
            )

        if food_preference and food_preference.strip():
            query = query.filter(
                RoommateProfile.food_preference.ilike(f"%{food_preference.strip()}%")
            )

        if smoking_preference and smoking_preference.strip():
            query = query.filter(
                RoommateProfile.smoking_preference.ilike(f"%{smoking_preference.strip()}%")
            )

        for key, column in [
            ("min_age", RoommateProfile.age),
            ("max_age", RoommateProfile.age)
        ]:
            value = filters.get(key)

            if value is not None:
                if isinstance(value, bool):
                    raise ValueError

                age = int(value)

                if not 18 <= age <= 100:
                    return {
                        "success": False,
                        "message": f"{key} must be between 18 and 100."
                    }, 400

                if key == "min_age":
                    query = query.filter(column >= age)
                else:
                    query = query.filter(column <= age)

        min_budget = filters.get("min_budget")
        max_budget = filters.get("max_budget")

        if min_budget is not None:
            if isinstance(min_budget, bool):
                raise ValueError

            min_budget = Decimal(str(min_budget))

            if not min_budget.is_finite() or min_budget < 0:
                raise ValueError

            query = query.filter(
                RoommateProfile.monthly_budget >= min_budget
            )

        if max_budget is not None:
            if isinstance(max_budget, bool):
                raise ValueError

            max_budget = Decimal(str(max_budget))

            if not max_budget.is_finite() or max_budget < 0:
                raise ValueError

            query = query.filter(
                RoommateProfile.monthly_budget <= max_budget
            )

        if (
            min_budget is not None
            and max_budget is not None
            and min_budget > max_budget
        ):
            return {
                "success": False,
                "message": "Minimum budget cannot exceed maximum budget."
            }, 400

        min_age = filters.get("min_age")
        max_age = filters.get("max_age")

        if (
            min_age is not None
            and max_age is not None
            and int(min_age) > int(max_age)
        ):
            return {
                "success": False,
                "message": "Minimum age cannot exceed maximum age."
            }, 400

        page = filters.get("page", 1)
        per_page = filters.get("per_page", 10)

        if isinstance(page, bool) or isinstance(per_page, bool):
            raise ValueError

        page = int(page)
        per_page = int(per_page)

        if page < 1 or per_page < 1 or per_page > 50:
            return {
                "success": False,
                "message": "Page must be at least 1 and per_page must be between 1 and 50."
            }, 400

        total = query.count()

        results = (
            query
            .order_by(RoommateProfile.created_at.desc())
            .offset((page - 1) * per_page)
            .limit(per_page)
            .all()
        )

        roommates = [
            serialize_roommate_profile(profile, roommate_user)
            for profile, roommate_user in results
        ]

        return {
            "success": True,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page,
            "roommates": roommates
        }, 200

    except (ValueError, TypeError, InvalidOperation):
        return {
            "success": False,
            "message": "Invalid search or filter values."
        }, 400


def get_roommate_details(user_id, roommate_id):
    user, error, status_code = validate_tenant(user_id)

    if error:
        return error, status_code

    if user.id == roommate_id:
        return {
            "success": False,
            "message": "You cannot view your own profile through roommate discovery."
        }, 400

    result = (
        db.session.query(RoommateProfile, User)
        .join(User, RoommateProfile.user_id == User.id)
        .filter(
            User.id == roommate_id,
            User.role == "tenant"
        )
        .first()
    )

    if not result:
        return {
            "success": False,
            "message": "Roommate profile not found."
        }, 404

    profile, roommate_user = result

    return {
        "success": True,
        "roommate": serialize_roommate_profile(profile, roommate_user)
    }, 200


def add_roommate_to_shortlist(user_id, roommate_id):
    user, error, status_code = validate_tenant(user_id)

    if error:
        return error, status_code

    if user.id == roommate_id:
        return {
            "success": False,
            "message": "You cannot shortlist yourself."
        }, 400

    roommate = User.query.filter_by(
        id=roommate_id,
        role="tenant"
    ).first()

    if not roommate:
        return {
            "success": False,
            "message": "Roommate user not found."
        }, 404

    profile = RoommateProfile.query.filter_by(
        user_id=roommate.id
    ).first()

    if not profile:
        return {
            "success": False,
            "message": "Roommate profile not found."
        }, 404

    existing = RoommateShortlist.query.filter_by(
        tenant_id=user.id,
        roommate_id=roommate.id
    ).first()

    if existing:
        return {
            "success": False,
            "message": "Roommate is already in your shortlist."
        }, 409

    try:
        shortlist = RoommateShortlist(
            tenant_id=user.id,
            roommate_id=roommate.id
        )

        db.session.add(shortlist)
        db.session.commit()

        return {
            "success": True,
            "message": "Roommate added to shortlist successfully."
        }, 201

    except Exception:
        db.session.rollback()
        raise


def remove_roommate_from_shortlist(user_id, roommate_id):
    user, error, status_code = validate_tenant(user_id)

    if error:
        return error, status_code

    shortlist = RoommateShortlist.query.filter_by(
        tenant_id=user.id,
        roommate_id=roommate_id
    ).first()

    if not shortlist:
        return {
            "success": False,
            "message": "Roommate not found in your shortlist."
        }, 404

    try:
        db.session.delete(shortlist)
        db.session.commit()

        return {
            "success": True,
            "message": "Roommate removed from shortlist successfully."
        }, 200

    except Exception:
        db.session.rollback()
        raise


def get_roommate_shortlist(user_id):
    user, error, status_code = validate_tenant(user_id)

    if error:
        return error, status_code

    results = (
        db.session.query(RoommateShortlist, RoommateProfile, User)
        .join(
            User,
            RoommateShortlist.roommate_id == User.id
        )
        .join(
            RoommateProfile,
            RoommateProfile.user_id == User.id
        )
        .filter(RoommateShortlist.tenant_id == user.id)
        .order_by(RoommateShortlist.created_at.desc())
        .all()
    )

    roommates = []

    for shortlist, profile, roommate_user in results:
        roommate_data = serialize_roommate_profile(
            profile,
            roommate_user
        )

        roommate_data["shortlisted_at"] = (
            shortlist.created_at.isoformat()
            if shortlist.created_at else None
        )

        roommates.append(roommate_data)

    return {
        "success": True,
        "total": len(roommates),
        "roommates": roommates
    }, 200
