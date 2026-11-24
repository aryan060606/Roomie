
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity

from app.services.admin_service import (
    get_admin_dashboard_stats,
    get_pending_properties,
    get_recent_users,
    get_recent_activities,
    get_admin_users,
    get_admin_user_details,
    update_admin_user_status,
    get_all_admin_properties,
    update_property_approval
)
from app.utils.decorators import admin_required


admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


@admin_bp.route("/dashboard", methods=["GET"])
@admin_required
def admin_dashboard():
    try:
        stats = get_admin_dashboard_stats()

        return jsonify({
            "success": True,
            "message": "Admin dashboard statistics fetched successfully.",
            "data": stats
        }), 200

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to fetch admin dashboard statistics."
        }), 500


@admin_bp.route("/users/recent", methods=["GET"])
@admin_required
def admin_recent_users():
    try:
        limit = request.args.get("limit", default=5, type=int)

        if limit < 1 or limit > 100:
            return jsonify({
                "success": False,
                "message": "Limit must be between 1 and 100."
            }), 400

        result, status_code = get_recent_users(limit)

        return jsonify({
            "success": result.get("success", False),
            "message": "Recent users fetched successfully."
            if result.get("success")
            else result.get("message"),
            "data": result
        }), status_code

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to fetch recent users."
        }), 500


@admin_bp.route("/users", methods=["GET"])
@admin_required
def admin_users():
    try:
        page = request.args.get("page", default=1, type=int)
        per_page = request.args.get("per_page", default=10, type=int)
        search = request.args.get("search", default="", type=str)
        role = request.args.get("role", default="", type=str)
        status = request.args.get("status", default="", type=str)

        if page < 1:
            return jsonify({
                "success": False,
                "message": "Page must be at least 1."
            }), 400

        if per_page < 1 or per_page > 100:
            return jsonify({
                "success": False,
                "message": "Per page must be between 1 and 100."
            }), 400

        if role and role.lower() not in ["all", "tenant", "owner", "admin"]:
            return jsonify({
                "success": False,
                "message": "Invalid role filter."
            }), 400

        if status and status.lower() not in [
            "all", "active", "suspended", "inactive"
        ]:
            return jsonify({
                "success": False,
                "message": "Invalid status filter."
            }), 400

        result, status_code = get_admin_users(
            page=page,
            per_page=per_page,
            search=search,
            role=role,
            status=status
        )

        return jsonify({
            "success": result.get("success", False),
            "message": "Users fetched successfully."
            if result.get("success")
            else result.get("message"),
            "data": result
        }), status_code

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to fetch users."
        }), 500


@admin_bp.route("/users/<int:user_id>", methods=["GET"])
@admin_required
def admin_user_details(user_id):
    try:
        result, status_code = get_admin_user_details(user_id)

        return jsonify({
            "success": result.get("success", False),
            "message": "User details fetched successfully."
            if result.get("success")
            else result.get("message"),
            "data": result
        }), status_code

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to fetch user details."
        }), 500


@admin_bp.route("/users/<int:user_id>/status", methods=["PUT"])
@admin_required
def admin_update_user_status(user_id):
    try:
        data = request.get_json(silent=True) or {}
        is_active = data.get("is_active")

        if not isinstance(is_active, bool):
            return jsonify({
                "success": False,
                "message": "is_active must be a boolean value."
            }), 400

        admin_id = get_jwt_identity()

        result, status_code = update_admin_user_status(
            user_id=user_id,
            is_active=is_active,
            admin_id=admin_id
        )

        return jsonify(result), status_code

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to update user account status."
        }), 500


@admin_bp.route("/activities/recent", methods=["GET"])
@admin_required
def admin_recent_activities():
    try:
        limit = request.args.get("limit", default=5, type=int)

        if limit < 1 or limit > 100:
            return jsonify({
                "success": False,
                "message": "Limit must be between 1 and 100."
            }), 400

        result, status_code = get_recent_activities(limit)

        return jsonify({
            "success": result.get("success", False),
            "message": "Recent activities fetched successfully."
            if result.get("success")
            else result.get("message"),
            "data": result
        }), status_code


    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to fetch recent activities."
        }), 500


@admin_bp.route("/properties/pending", methods=["GET"])
@admin_required
def admin_pending_properties():
    try:
        result, status_code = get_pending_properties()

        return jsonify({
            "success": True,
            "message": "Pending properties fetched successfully.",
            "data": result
        }), status_code

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to fetch pending properties."
        }), 500


@admin_bp.route(
    "/properties/<int:property_id>/approve",
    methods=["PUT"]
)
@admin_required
def admin_approve_property(property_id):
    try:
        result, status_code = update_property_approval(
            property_id,
            "Approved"
        )

        return jsonify(result), status_code

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to approve property."
        }), 500


@admin_bp.route(
    "/properties/<int:property_id>/reject",
    methods=["PUT"]
)
@admin_required
def admin_reject_property(property_id):
    try:
        result, status_code = update_property_approval(
            property_id,
            "Rejected"
        )

        return jsonify(result), status_code

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to reject property."
        }), 500

@admin_bp.route("/properties", methods=["GET"])
@admin_required
def admin_all_properties():
    try:
        page = request.args.get("page", default=1, type=int)
        per_page = request.args.get("per_page", default=10, type=int)
        search = request.args.get("search", default="", type=str)
        status = request.args.get("status", default="all", type=str)

        if page < 1:
            return jsonify({
                "success": False,
                "message": "Page must be at least 1."
            }), 400

        if per_page < 1 or per_page > 100:
            return jsonify({
                "success": False,
                "message": "Per page must be between 1 and 100."
            }), 400

        if status.lower() not in [
            "all", "pending", "approved", "rejected"
        ]:
            return jsonify({
                "success": False,
                "message": "Invalid property approval status."
            }), 400

        result, status_code = get_all_admin_properties(
            page=page,
            per_page=per_page,
            search=search,
            status=status
        )

        return jsonify({
            "success": result.get("success", False),
            "message": "Properties fetched successfully."
            if result.get("success")
            else result.get("message"),
            "data": result
        }), status_code

    except Exception:
        return jsonify({
            "success": False,
            "message": "Failed to fetch admin properties."
        }), 500
