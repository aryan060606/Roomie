
from app import db
from app.models.user import User
from app.models.activity_log import ActivityLog


def log_activity(user_id, activity_type, title, description=None):
    try:
        if user_id is not None:
            user = User.query.get(user_id)

            if not user:
                return {
                    "success": False,
                    "message": "User not found."
                }, 404

        if not isinstance(activity_type, str) or not activity_type.strip():
            return {
                "success": False,
                "message": "Activity type is required."
            }, 400

        if len(activity_type.strip()) > 50:
            return {
                "success": False,
                "message": "Activity type cannot exceed 50 characters."
            }, 400

        if not isinstance(title, str) or not title.strip():
            return {
                "success": False,
                "message": "Activity title is required."
            }, 400

        if len(title.strip()) > 150:
            return {
                "success": False,
                "message": "Activity title cannot exceed 150 characters."
            }, 400

        if description is not None and not isinstance(description, str):
            return {
                "success": False,
                "message": "Activity description must be text."
            }, 400

        activity = ActivityLog(
            user_id=user_id,
            activity_type=activity_type.strip(),
            title=title.strip(),
            description=description.strip() if description else None
        )

        db.session.add(activity)
        db.session.commit()

        return {
            "success": True,
            "message": "Activity logged successfully.",
            "activity": {
                "id": activity.id,
                "user_id": activity.user_id,
                "activity_type": activity.activity_type,
                "title": activity.title,
                "description": activity.description,
                "created_at": activity.created_at.isoformat()
            }
        }, 201

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to log activity."
        }, 500


def get_user_activities(user_id, page=1, per_page=20):
    try:
        user = User.query.get(user_id)

        if not user:
            return {
                "success": False,
                "message": "User not found."
            }, 404

        pagination = (
            ActivityLog.query
            .filter_by(user_id=user_id)
            .order_by(ActivityLog.created_at.desc())
            .paginate(
                page=page,
                per_page=per_page,
                error_out=False
            )
        )

        activities = []

        for activity in pagination.items:
            activities.append({
                "id": activity.id,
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
            "message": "User activities fetched successfully.",
            "activities": activities,
            "pagination": {
                "page": pagination.page,
                "per_page": pagination.per_page,
                "total": pagination.total,
                "pages": pagination.pages
            }
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to fetch user activities."
        }, 500
