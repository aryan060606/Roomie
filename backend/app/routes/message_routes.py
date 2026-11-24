
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.message_service import (
    create_or_get_conversation,
    get_user_conversations,
    send_message,
    get_conversation_messages,
    mark_messages_as_read
)

message_bp = Blueprint(
    "messages",
    __name__,
    url_prefix="/api/messages"
)


@message_bp.route("/conversations", methods=["POST"])
@jwt_required()
def create_conversation_route():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    participant_id = data.get("participant_id")
    property_id = data.get("property_id")

    if participant_id is None:
        return jsonify({
            "success": False,
            "message": "Participant ID is required."
        }), 400

    try:
        if isinstance(participant_id, bool):
            raise ValueError

        participant_id = int(participant_id)

        if property_id is not None:
            if isinstance(property_id, bool):
                raise ValueError
            property_id = int(property_id)

    except (ValueError, TypeError):
        return jsonify({
            "success": False,
            "message": "Participant ID or property ID is invalid."
        }), 400

    response, status_code = create_or_get_conversation(
        user_id,
        participant_id,
        property_id
    )

    return jsonify(response), status_code


@message_bp.route("/conversations", methods=["GET"])
@jwt_required()
def get_user_conversations_route():
    user_id = int(get_jwt_identity())

    response, status_code = get_user_conversations(user_id)

    return jsonify(response), status_code


@message_bp.route(
    "/conversations/<int:conversation_id>/send",
    methods=["POST"]
)
@jwt_required()
def send_message_route(conversation_id):
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    message_text = data.get("message_text")

    response, status_code = send_message(
        user_id,
        conversation_id,
        message_text
    )

    return jsonify(response), status_code


@message_bp.route(
    "/conversations/<int:conversation_id>",
    methods=["GET"]
)
@jwt_required()
def get_conversation_messages_route(conversation_id):
    user_id = int(get_jwt_identity())

    page = request.args.get("page", 1)
    per_page = request.args.get("per_page", 20)

    response, status_code = get_conversation_messages(
        user_id,
        conversation_id,
        page,
        per_page
    )

    return jsonify(response), status_code


@message_bp.route(
    "/conversations/<int:conversation_id>/read",
    methods=["PUT"]
)
@jwt_required()
def mark_messages_as_read_route(conversation_id):
    user_id = int(get_jwt_identity())

    response, status_code = mark_messages_as_read(
        user_id,
        conversation_id
    )

    return jsonify(response), status_code
