
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.activity_service import get_user_activities


activity_bp = Blueprint(
    "activity",
    __name__,
    url_prefix="/api/activities"
)


@activity_bp.route("/my", methods=["GET"])
@jwt_required()
def fetch_my_activities():
    user_id = int(get_jwt_identity())

    page = request.args.get("page", default=1, type=int)
    per_page = request.args.get("per_page", default=20, type=int)

    if page is None or page < 1:
        return jsonify({
            "success": False,
            "message": "Page must be a positive integer."
        }), 400

    if per_page is None or per_page < 1 or per_page > 100:
        return jsonify({
            "success": False,
            "message": "Per page must be between 1 and 100."
        }), 400

    response, status_code = get_user_activities(
        user_id=user_id,
        page=page,
        per_page=per_page
    )

    return jsonify(response), status_code
