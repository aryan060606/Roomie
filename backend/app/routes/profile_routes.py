
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.profile_service import (
    get_user_profile,
    update_user_profile,
    create_roommate_profile,
    get_roommate_profile,
    update_roommate_profile
)

profile_bp = Blueprint("profile", __name__, url_prefix="/api/profile")


@profile_bp.route("/", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = int(get_jwt_identity())

    response, status_code = get_user_profile(user_id)

    return jsonify(response), status_code


@profile_bp.route("/", methods=["PUT"])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())

    profile_data = request.get_json()

    if not isinstance(profile_data, dict) or not profile_data:
        return jsonify({
            "success": False,
            "message": "Valid profile data is required."
        }), 400

    response, status_code = update_user_profile(user_id, profile_data)

    return jsonify(response), status_code


@profile_bp.route("/roommate", methods=["POST"])
@jwt_required()
def create_roommate():
    user_id = int(get_jwt_identity())

    profile_data = request.get_json()

    if not isinstance(profile_data, dict) or not profile_data:
        return jsonify({
            "success": False,
            "message": "Valid roommate profile data is required."
        }), 400

    response, status_code = create_roommate_profile(user_id, profile_data)

    return jsonify(response), status_code


@profile_bp.route("/roommate", methods=["GET"])
@jwt_required()
def get_roommate():
    user_id = int(get_jwt_identity())

    response, status_code = get_roommate_profile(user_id)

    return jsonify(response), status_code


@profile_bp.route("/roommate", methods=["PUT"])
@jwt_required()
def update_roommate():
    user_id = int(get_jwt_identity())

    profile_data = request.get_json()

    if not isinstance(profile_data, dict) or not profile_data:
        return jsonify({
            "success": False,
            "message": "Valid roommate profile data is required."
        }), 400

    response, status_code = update_roommate_profile(user_id, profile_data)

    return jsonify(response), status_code
