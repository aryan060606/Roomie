
from sqlalchemy import or_, and_

from app import db
from app.models.user import User, utc_now
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.property import Property


def create_or_get_conversation(user_id, participant_id, property_id=None):
    user = User.query.filter_by(id=user_id).first()
    participant = User.query.filter_by(id=participant_id).first()

    if not user or not participant:
        return {
            "success": False,
            "message": "User or participant not found."
        }, 404

    if user.id == participant.id:
        return {
            "success": False,
            "message": "You cannot create a conversation with yourself."
        }, 400

    roles = {user.role, participant.role}

    if roles != {"tenant", "owner"}:
        return {
            "success": False,
            "message": "Conversations are only allowed between tenants and owners."
        }, 403

    if property_id is not None:
        property_record = Property.query.filter_by(id=property_id).first()

        if not property_record:
            return {
                "success": False,
                "message": "Property not found."
            }, 404

        owner_id = user.id if user.role == "owner" else participant.id

        if property_record.owner_id != owner_id:
            return {
                "success": False,
                "message": "The property does not belong to the owner in this conversation."
            }, 403

    participant_one_id = min(user.id, participant.id)
    participant_two_id = max(user.id, participant.id)

    conversation = Conversation.query.filter_by(
        participant_one_id=participant_one_id,
        participant_two_id=participant_two_id,
        property_id=property_id
    ).first()

    if conversation:
        return {
            "success": True,
            "message": "Conversation already exists.",
            "conversation_id": conversation.id
        }, 200

    try:
        conversation = Conversation(
            participant_one_id=participant_one_id,
            participant_two_id=participant_two_id,
            property_id=property_id
        )

        db.session.add(conversation)
        db.session.commit()

        return {
            "success": True,
            "message": "Conversation created successfully.",
            "conversation_id": conversation.id
        }, 201

    except Exception:
        db.session.rollback()
        raise


def get_user_conversations(user_id):
    user = User.query.filter_by(id=user_id).first()

    if not user:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    conversations = Conversation.query.filter(
        or_(
            Conversation.participant_one_id == user_id,
            Conversation.participant_two_id == user_id
        )
    ).order_by(Conversation.updated_at.desc()).all()

    conversation_list = []

    for conversation in conversations:
        other_user_id = (
            conversation.participant_two_id
            if conversation.participant_one_id == user_id
            else conversation.participant_one_id
        )

        other_user = User.query.filter_by(id=other_user_id).first()

        last_message = Message.query.filter_by(
            conversation_id=conversation.id
        ).order_by(Message.created_at.desc(), Message.id.desc()).first()

        unread_count = Message.query.filter(
            Message.conversation_id == conversation.id,
            Message.sender_id != user_id,
            Message.is_read.is_(False)
        ).count()

        conversation_list.append({
            "conversation_id": conversation.id,
            "participant": {
                "id": other_user.id,
                "full_name": other_user.full_name,
                "role": other_user.role
            } if other_user else None,
            "property_id": conversation.property_id,
            "last_message": {
                "id": last_message.id,
                "sender_id": last_message.sender_id,
                "message_text": last_message.message_text,
                "is_read": last_message.is_read,
                "created_at": last_message.created_at.isoformat()
            } if last_message else None,
            "unread_count": unread_count,
            "created_at": conversation.created_at.isoformat(),
            "updated_at": conversation.updated_at.isoformat()
        })

    return {
        "success": True,
        "total": len(conversation_list),
        "conversations": conversation_list
    }, 200


def send_message(user_id, conversation_id, message_text):
    conversation = Conversation.query.filter(
        Conversation.id == conversation_id,
        or_(
            Conversation.participant_one_id == user_id,
            Conversation.participant_two_id == user_id
        )
    ).first()

    if not conversation:
        return {
            "success": False,
            "message": "Conversation not found or access denied."
        }, 404

    if not isinstance(message_text, str) or not message_text.strip():
        return {
            "success": False,
            "message": "Message text cannot be empty."
        }, 400

    message_text = message_text.strip()

    if len(message_text) > 5000:
        return {
            "success": False,
            "message": "Message cannot exceed 5000 characters."
        }, 400

    try:
        message = Message(
            conversation_id=conversation.id,
            sender_id=user_id,
            message_text=message_text
        )

        db.session.add(message)
        conversation.updated_at = utc_now()
        db.session.commit()

        return {
            "success": True,
            "message": "Message sent successfully.",
            "data": {
                "id": message.id,
                "conversation_id": message.conversation_id,
                "sender_id": message.sender_id,
                "message_text": message.message_text,
                "is_read": message.is_read,
                "created_at": message.created_at.isoformat()
            }
        }, 201

    except Exception:
        db.session.rollback()
        raise


def get_conversation_messages(user_id, conversation_id, page=1, per_page=20):
    conversation = Conversation.query.filter(
        Conversation.id == conversation_id,
        or_(
            Conversation.participant_one_id == user_id,
            Conversation.participant_two_id == user_id
        )
    ).first()

    if not conversation:
        return {
            "success": False,
            "message": "Conversation not found or access denied."
        }, 404

    try:
        if isinstance(page, bool) or isinstance(per_page, bool):
            raise ValueError

        page = int(page)
        per_page = int(per_page)

        if page < 1 or per_page < 1 or per_page > 100:
            raise ValueError

    except (ValueError, TypeError):
        return {
            "success": False,
            "message": "Page must be at least 1 and per_page must be between 1 and 100."
        }, 400

    query = Message.query.filter_by(
        conversation_id=conversation.id
    )

    total = query.count()

    messages = query.order_by(
        Message.created_at.asc(),
        Message.id.asc()
    ).offset((page - 1) * per_page).limit(per_page).all()

    total_pages = (total + per_page - 1) // per_page

    return {
        "success": True,
        "conversation_id": conversation.id,
        "pagination": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": total_pages
        },
        "messages": [
            {
                "id": message.id,
                "sender_id": message.sender_id,
                "message_text": message.message_text,
                "is_read": message.is_read,
                "created_at": message.created_at.isoformat()
            }
            for message in messages
        ]
    }, 200


def mark_messages_as_read(user_id, conversation_id):
    conversation = Conversation.query.filter(
        Conversation.id == conversation_id,
        or_(
            Conversation.participant_one_id == user_id,
            Conversation.participant_two_id == user_id
        )
    ).first()

    if not conversation:
        return {
            "success": False,
            "message": "Conversation not found or access denied."
        }, 404

    try:
        unread_messages = Message.query.filter(
            Message.conversation_id == conversation.id,
            Message.sender_id != user_id,
            Message.is_read.is_(False)
        ).all()

        for message in unread_messages:
            message.is_read = True

        db.session.commit()

        return {
            "success": True,
            "message": "Messages marked as read successfully.",
            "updated_count": len(unread_messages)
        }, 200

    except Exception:
        db.session.rollback()
        raise
