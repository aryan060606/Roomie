
from datetime import datetime, timedelta

from app import db
from app.models.user import User
from app.models.property import Property
from app.models.property_application import PropertyApplication
from app.models.activity_log import ActivityLog
from app.models.report import Report
from app.models.property_image import PropertyImage

def get_admin_dashboard_stats():
    total_users = User.query.count()

    total_tenants = User.query.filter_by(role="tenant").count()

    total_owners = User.query.filter_by(role="owner").count()

    total_properties = Property.query.count()

    pending_properties = Property.query.filter_by(
        approval_status="Pending"
    ).count()

    approved_properties = Property.query.filter_by(
        approval_status="Approved"
    ).count()

    rejected_properties = Property.query.filter_by(
        approval_status="Rejected"
    ).count()

    total_applications = PropertyApplication.query.count()

    open_reports = Report.query.filter(
        Report.status.in_(["Pending", "In Review"])
    ).count()

    return {
        "total_users": total_users,
        "total_tenants": total_tenants,
        "total_owners": total_owners,
        "total_properties": total_properties,
        "pending_properties": pending_properties,
        "approved_properties": approved_properties,
        "rejected_properties": rejected_properties,
        "total_applications": total_applications,
        "open_reports": open_reports
    }


def serialize_user(user):
    return {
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


def get_recent_users(limit=5):
    try:
        users = (
            User.query
            .order_by(User.created_at.desc())
            .limit(limit)
            .all()
        )

        user_list = [serialize_user(user) for user in users]

        return {
            "success": True,
            "total": len(user_list),
            "users": user_list
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to fetch recent users."
        }, 500


def get_admin_users(page=1, per_page=10, search=None, role=None, status=None):
    try:
        query = User.query

        if search:
            search_term = f"%{search.strip()}%"
            query = query.filter(
                db.or_(
                    User.full_name.ilike(search_term),
                    User.email.ilike(search_term)
                )
            )

        if role and role.lower() != "all":
            query = query.filter(User.role.ilike(role.strip()))

        if status and status.lower() != "all":
            if status.lower() == "active":
                query = query.filter(User.is_active.is_(True))
            elif status.lower() in ["suspended", "inactive"]:
                query = query.filter(User.is_active.is_(False))

        pagination = (
            query
            .order_by(User.created_at.desc())
            .paginate(
                page=page,
                per_page=per_page,
                error_out=False
            )
        )

        users = [serialize_user(user) for user in pagination.items]

        seven_days_ago = datetime.utcnow() - timedelta(days=7)

        stats = {
            "total_users": User.query.count(),
            "active_users": User.query.filter_by(is_active=True).count(),
            "suspended_users": User.query.filter_by(is_active=False).count(),
            "new_users": User.query.filter(
                User.created_at >= seven_days_ago
            ).count()
        }

        return {
            "success": True,
            "users": users,
            "stats": stats,
            "pagination": {
                "page": pagination.page,
                "per_page": pagination.per_page,
                "total": pagination.total,
                "pages": pagination.pages,
                "has_next": pagination.has_next,
                "has_prev": pagination.has_prev
            }
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to fetch users."
        }, 500


def get_admin_user_details(user_id):
    try:
        user = User.query.get(user_id)

        if not user:
            return {
                "success": False,
                "message": "User not found."
            }, 404

        return {
            "success": True,
            "user": serialize_user(user)
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to fetch user details."
        }, 500


def update_admin_user_status(user_id, is_active, admin_id):
    try:
        user = User.query.get(user_id)

        if not user:
            return {
                "success": False,
                "message": "User not found."
            }, 404

        if str(user.id) == str(admin_id) and is_active is False:
            return {
                "success": False,
                "message": "You cannot suspend your own admin account."
            }, 400

        if user.is_active == is_active:
            return {
                "success": True,
                "message": (
                    "User account is already active."
                    if is_active
                    else "User account is already suspended."
                ),
                "user": serialize_user(user)
            }, 200

        user.is_active = is_active
        db.session.commit()

        return {
            "success": True,
            "message": (
                "User account activated successfully."
                if is_active
                else "User account suspended successfully."
            ),
            "user": serialize_user(user)
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to update user account status."
        }, 500


def get_recent_activities(limit=5):
    try:
        activities = (
            db.session.query(ActivityLog, User)
            .outerjoin(User, ActivityLog.user_id == User.id)
            .order_by(ActivityLog.created_at.desc())
            .limit(limit)
            .all()
        )

        activity_list = []

        for activity, user in activities:
            activity_list.append({
                "id": activity.id,
                "user_id": activity.user_id,
                "user_name": user.full_name if user else None,
                "user_email": user.email if user else None,
                "activity_type": activity.activity_type,
                "title": activity.title,
                "description": activity.description,
                "created_at": (
                    activity.created_at.isoformat()
                    if activity.created_at else None
                )
            })

        return {
            "success": True,
            "total": len(activity_list),
            "activities": activity_list
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to fetch recent activities."
        }, 500


def get_pending_properties():
    pending_properties = (
        db.session.query(Property, User)
        .join(User, Property.owner_id == User.id)
        .filter(Property.approval_status == "Pending")
        .order_by(Property.created_at.desc())
        .all()
    )

    property_list = []

    for property_obj, owner in pending_properties:
        property_list.append({
            "id": property_obj.id,
            "owner_id": property_obj.owner_id,
            "owner_name": owner.full_name,
            "owner_email": owner.email,
            "title": property_obj.title,
            "property_type": property_obj.property_type,
            "description": property_obj.description,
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
            "listing_status": property_obj.listing_status,
            "approval_status": property_obj.approval_status,
            "created_at": (
                property_obj.created_at.isoformat()
                if property_obj.created_at else None
            )
        })

    return {
        "success": True,
        "total": len(property_list),
        "properties": property_list
    }, 200


def update_property_approval(property_id, decision):
    property_obj = Property.query.get(property_id)

    if not property_obj:
        return {
            "success": False,
            "message": "Property not found."
        }, 404

    if property_obj.approval_status != "Pending":
        return {
            "success": False,
            "message": "Only pending properties can be approved or rejected."
        }, 400

    if decision not in ["Approved", "Rejected"]:
        return {
            "success": False,
            "message": "Invalid approval decision."
        }, 400

    try:
        property_obj.approval_status = decision

        if decision == "Approved":
            property_obj.listing_status = "Published"
            message = "Property approved and published successfully."
        else:
            property_obj.listing_status = "Draft"
            message = "Property rejected successfully."

        db.session.commit()

        return {
            "success": True,
            "message": message,
            "property": {
                "id": property_obj.id,
                "title": property_obj.title,
                "approval_status": property_obj.approval_status,
                "listing_status": property_obj.listing_status
            }
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to update property approval status."
        }, 500

def get_all_admin_properties(
    page=1,
    per_page=10,
    search=None,
    status=None
):
    try:
        query = (
            db.session.query(Property, User)
            .join(User, Property.owner_id == User.id)
        )

        if search:
            search_term = f"%{search.strip()}%"

            query = query.filter(
                db.or_(
                    Property.title.ilike(search_term),
                    User.full_name.ilike(search_term),
                    User.email.ilike(search_term),
                    Property.address.ilike(search_term),
                    Property.city.ilike(search_term),
                    Property.state.ilike(search_term)
                )
            )

        if status and status.lower() != "all":
            query = query.filter(
                Property.approval_status.ilike(status.strip())
            )

        total_listings = Property.query.count()

        pending_listings = Property.query.filter_by(
            approval_status="Pending"
        ).count()

        approved_listings = Property.query.filter_by(
            approval_status="Approved"
        ).count()

        rejected_listings = Property.query.filter_by(
            approval_status="Rejected"
        ).count()

        pagination = (
            query
            .order_by(Property.created_at.desc())
            .paginate(
                page=page,
                per_page=per_page,
                error_out=False
            )
        )

        property_ids = [
            property_obj.id
            for property_obj, owner in pagination.items
        ]

        images = (
            PropertyImage.query
            .filter(PropertyImage.property_id.in_(property_ids))
            .order_by(
                PropertyImage.is_primary.desc(),
                PropertyImage.id.asc()
            )
            .all()
            if property_ids else []
        )

        images_by_property = {}

        for image in images:
            images_by_property.setdefault(
                image.property_id,
                []
            ).append({
                "id": image.id,
                "image_url": image.image_url,
                "is_primary": image.is_primary
            })

        property_list = []

        for property_obj, owner in pagination.items:
            property_images = images_by_property.get(
                property_obj.id,
                []
            )

            primary_image = next(
                (
                    image["image_url"]
                    for image in property_images
                    if image["is_primary"]
                ),
                property_images[0]["image_url"]
                if property_images else None
            )

            property_list.append({
                "id": property_obj.id,
                "owner_id": property_obj.owner_id,
                "owner_name": owner.full_name,
                "owner_email": owner.email,
                "title": property_obj.title,
                "property_type": property_obj.property_type,
                "description": property_obj.description,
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
                    if property_obj.area_sqft is not None
                    else None
                ),
                "available_from": (
                    property_obj.available_from.isoformat()
                    if property_obj.available_from
                    else None
                ),
                "listing_status": property_obj.listing_status,
                "approval_status": property_obj.approval_status,
                "created_at": (
                    property_obj.created_at.isoformat()
                    if property_obj.created_at
                    else None
                ),
                "primary_image": primary_image,
                "images": property_images
            })

        return {
            "success": True,
            "properties": property_list,
            "stats": {
                "total_listings": total_listings,
                "pending_listings": pending_listings,
                "approved_listings": approved_listings,
                "rejected_listings": rejected_listings
            },
            "pagination": {
                "page": pagination.page,
                "per_page": pagination.per_page,
                "total": pagination.total,
                "pages": pagination.pages,
                "has_next": pagination.has_next,
                "has_prev": pagination.has_prev
            }
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to fetch admin properties."
        }, 500
