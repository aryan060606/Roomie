
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.roommate_service import (
    browse_roommates,
    get_roommate_details,
    add_roommate_to_shortlist,
    remove_roommate_from_shortlist,
    get_roommate_shortlist
)

roommate_bp = Blueprint(
    "roommate",
    __name__,
    url_prefix="/api/roommates"
)


@roommate_bp.route("/", methods=["GET"])
@jwt_required()
def browse_roommates_route():
    user_id = int(get_jwt_identity())

    filters = {
        "search": request.args.get("search"),
        "location": request.args.get("location"),
        "occupation": request.args.get("occupation"),
        "lifestyle": request.args.get("lifestyle"),
        "food_preference": request.args.get("food_preference"),
        "smoking_preference": request.args.get("smoking_preference"),
        "min_age": request.args.get("min_age"),
        "max_age": request.args.get("max_age"),
        "min_budget": request.args.get("min_budget"),
        "max_budget": request.args.get("max_budget"),
        "page": request.args.get("page", 1),
        "per_page": request.args.get("per_page", 10)
    }

    response, status_code = browse_roommates(user_id, filters)

    return jsonify(response), status_code


@roommate_bp.route("/<int:roommate_id>", methods=["GET"])
@jwt_required()
def get_roommate_details_route(roommate_id):
    user_id = int(get_jwt_identity())

    response, status_code = get_roommate_details(
        user_id,
        roommate_id
    )

    return jsonify(response), status_code


@roommate_bp.route("/shortlist", methods=["GET"])
@jwt_required()
def get_roommate_shortlist_route():
    user_id = int(get_jwt_identity())

    response, status_code = get_roommate_shortlist(user_id)

    return jsonify(response), status_code


@roommate_bp.route("/shortlist/<int:roommate_id>", methods=["POST"])
@jwt_required()
def add_roommate_shortlist_route(roommate_id):
    user_id = int(get_jwt_identity())

    response, status_code = add_roommate_to_shortlist(
        user_id,
        roommate_id
    )

    return jsonify(response), status_code


@roommate_bp.route("/shortlist/<int:roommate_id>", methods=["DELETE"])
@jwt_required()
def remove_roommate_shortlist_route(roommate_id):
    user_id = int(get_jwt_identity())

    response, status_code = remove_roommate_from_shortlist(
        user_id,
        roommate_id
    )

    return jsonify(response), status_code
