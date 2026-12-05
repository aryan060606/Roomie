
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


def normalize_preference(value):
    if value is None:
        return None

    normalized = " ".join(str(value).strip().lower().split())

    if not normalized:
        return None

    aliases = {
        "non vegetarian": "non-vegetarian",
        "non veg": "non-vegetarian",
        "non-veg": "non-vegetarian",
        "vegetarian": "vegetarian",
        "non smoker": "non-smoker",
        "non-smoker": "non-smoker",
        "doesnt matter": "no preference",
        "doesn't matter": "no preference",
        "any": "no preference",
        "flexible": "flexible"
    }

    return aliases.get(normalized, normalized)


def compare_preference(first, second, allow_no_preference=False):
    first_value = normalize_preference(first)
    second_value = normalize_preference(second)

    if first_value is None or second_value is None:
        return None

    if allow_no_preference:
        if first_value in ("no preference", "flexible"):
            return 1.0

        if second_value in ("no preference", "flexible"):
            return 1.0

    return 1.0 if first_value == second_value else 0.0


def compare_budget(first, second):
    if first is None or second is None:
        return None

    try:
        first_value = Decimal(str(first))
        second_value = Decimal(str(second))
    except (InvalidOperation, TypeError, ValueError):
        return None

    if not first_value.is_finite() or not second_value.is_finite():
        return None

    if first_value < 0 or second_value < 0:
        return None

    highest = max(first_value, second_value)

    if highest == 0:
        return 1.0

    difference = abs(first_value - second_value)
    similarity = Decimal("1") - (difference / highest)

    return float(max(Decimal("0"), similarity))


def compare_interests(first, second):
    if not isinstance(first, list) or not isinstance(second, list):
        return None

    first_interests = {
        normalize_preference(item)
        for item in first
        if normalize_preference(item)
    }

    second_interests = {
        normalize_preference(item)
        for item in second
        if normalize_preference(item)
    }

    if not first_interests or not second_interests:
        return None

    intersection = first_interests.intersection(second_interests)
    union = first_interests.union(second_interests)

    return len(intersection) / len(union)


def calculate_compatibility_score(current_profile, candidate_profile):
    if not current_profile or not candidate_profile:
        return None

    comparisons = [
        (
            20,
            compare_preference(
                current_profile.lifestyle,
                candidate_profile.lifestyle
            )
        ),
        (
            15,
            compare_preference(
                current_profile.food_preference,
                candidate_profile.food_preference,
                allow_no_preference=True
            )
        ),
        (
            15,
            compare_preference(
                current_profile.smoking_preference,
                candidate_profile.smoking_preference,
                allow_no_preference=True
            )
        ),
        (
            15,
            compare_preference(
                current_profile.preferred_environment,
                candidate_profile.preferred_environment
            )
        ),
        (
            15,
            compare_budget(
                current_profile.monthly_budget,
                candidate_profile.monthly_budget
            )
        ),
        (
            10,
            compare_preference(
                current_profile.location,
                candidate_profile.location
            )
        ),
        (
            5,
            compare_preference(
                current_profile.move_in_preference,
                candidate_profile.move_in_preference,
                allow_no_preference=True
            )
        ),
        (
            5,
            compare_interests(
                current_profile.interests,
                candidate_profile.interests
            )
        )
    ]

    available_weight = sum(
        weight
        for weight, score in comparisons
        if score is not None
    )

    if available_weight == 0:
        return None

    weighted_score = sum(
        weight * score
        for weight, score in comparisons
        if score is not None
    )

    return round((weighted_score / available_weight) * 100)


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

        current_profile = RoommateProfile.query.filter_by(
            user_id=user.id
        ).first()

        roommates = []

        for profile, roommate_user in results:
            roommate_data = serialize_roommate_profile(
                profile,
                roommate_user
            )

            compatibility_score = calculate_compatibility_score(
                current_profile,
                profile
            )

            roommate_data["compatibility_score"] = compatibility_score
            roommate_data["compatibility_available"] = (
                compatibility_score is not None
            )

            roommates.append(roommate_data)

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

    roommate_data = serialize_roommate_profile(
        profile,
        roommate_user
    )

    current_profile = RoommateProfile.query.filter_by(
        user_id=user.id
    ).first()

    compatibility_score = calculate_compatibility_score(
        current_profile,
        profile
    )

    roommate_data["compatibility_score"] = compatibility_score
    roommate_data["compatibility_available"] = (
        compatibility_score is not None
    )

    return {
        "success": True,
        "roommate": roommate_data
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
