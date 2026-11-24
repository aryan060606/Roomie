
from flask import Blueprint, jsonify, request, current_app
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt
)
from marshmallow import ValidationError

from app import db
from app.schemas.auth_schema import RegisterSchema, LoginSchema
from app.services.auth_service import (
    register_user,
    login_user,
    verify_email as verify_email_service,
    resend_verification_email,
    request_password_reset,
    reset_password
)
from app.services.email_service import send_email
from app.services.activity_service import log_activity
from app.models.user import User
from app.models.token_blocklist import TokenBlocklist


auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

register_schema = RegisterSchema()
login_schema = LoginSchema()


@auth_bp.route("/register", methods=["POST"])
def register():
    try:
        data = register_schema.load(request.get_json() or {})
        result, status_code = register_user(data)

        if not result["success"]:
            return jsonify(result), status_code

        user = result["user"]
        verification_token = result["verification_token"]

        frontend_url = current_app.config.get(
                    "FRONTEND_URL",
                     "http://localhost:5173"
                     ).rstrip("/")
        
        verification_link = (
                        f"{frontend_url}/verify-email"
                        f"?token={verification_token}"
                    )

        html_content = f"""
        <h2>Welcome to Roomie!</h2>
        <p>Thank you for registering.</p>
        <p>Please verify your email by clicking the link below:</p>
        <a href="{verification_link}">Verify Email</a>
        <p>This link expires in 24 hours.</p>
        """

        try:
            email_response = send_email(
                user["email"],
                "Verify Your Roomie Account",
                html_content
            )

            current_app.logger.info(
                "Registration email response received: %s",
                email_response
            )

        except Exception:
            current_app.logger.exception(
                "Registration verification email failed"
            )

            return jsonify({
                "success": False,
                "message": "Registration completed, but verification email could not be sent. Please try again later."
            }), 503

        return jsonify({
            "success": True,
            "message": "Registration successful. Please check your email to verify your account.",
            "user": user
        }), status_code

    except ValidationError as error:
        return jsonify({
            "success": False,
            "message": "Validation failed.",
            "errors": error.messages
        }), 400


@auth_bp.route("/login", methods=["POST"])
def login():
    try:
        data = login_schema.load(request.get_json() or {})

        result, status_code = login_user(
            data["email"],
            data["password"]
        )

        if not result["success"]:
            return jsonify(result), status_code

        user = result["user"]

        access_token = create_access_token(
            identity=str(user["id"])
        )

        return jsonify({
            "success": True,
            "message": result["message"],
            "access_token": access_token,
            "user": user
        }), status_code

    except ValidationError as error:
        return jsonify({
            "success": False,
            "message": "Validation failed.",
            "errors": error.messages
        }), 400


@auth_bp.route("/verify-email", methods=["GET"])
def verify_user_email():
    token = request.args.get("token", "")

    result, status_code = verify_email_service(token)

    return jsonify(result), status_code


@auth_bp.route("/resend-verification", methods=["POST"])
def resend_verification():
    data = request.get_json() or {}
    email = data.get("email", "")

    if not isinstance(email, str) or not email.strip():
        return jsonify({
            "success": False,
            "message": "A valid email address is required."
        }), 400

    result, status_code = resend_verification_email(email)

    current_app.logger.info(
        "Resend lookup: success=%s, user_found=%s, token_generated=%s",
        result.get("success"),
        bool(result.get("user")),
        bool(result.get("verification_token"))
    )

    if not result["success"]:
        return jsonify(result), status_code

    if "verification_token" not in result:
        return jsonify({
            "success": True,
            "message": result["message"]
        }), status_code

    user = result["user"]
    verification_token = result["verification_token"]

    frontend_url = current_app.config.get(
      "FRONTEND_URL",
       "http://localhost:5173"
       ).rstrip("/")

    verification_link = (
        f"{frontend_url}/verify-email"
        f"?token={verification_token}"
      )

    html_content = f"""
    <h2>Verify Your Roomie Account</h2>
    <p>Please click the link below to verify your email:</p>
    <a href="{verification_link}">Verify Email</a>
    <p>This link expires in 24 hours.</p>
    """

    try:
        email_response = send_email(
            user["email"],
            "Your New Roomie Verification Link",
            html_content
        )

        current_app.logger.info(
            "Resend API response received: %s",
            email_response
        )

    except Exception:
        current_app.logger.exception(
            "Resend verification email failed"
        )

        return jsonify({
            "success": False,
            "message": "A new verification link could not be sent. Please try again later."
        }), 503

    return jsonify({
        "success": True,
        "message": "Verification email request processed."
    }), 200


@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json() or {}
    email = data.get("email", "")

    if not isinstance(email, str) or not email.strip():
        return jsonify({
            "success": False,
            "message": "A valid email address is required."
        }), 400

    result, status_code = request_password_reset(email)

    if "reset_token" not in result:
        return jsonify({
            "success": True,
            "message": result["message"]
        }), status_code

    user = result["user"]
    reset_token = result["reset_token"]

    reset_link = f"http://localhost:5173/reset-password?token={reset_token}"

    html_content = f"""
    <h2>Reset Your Roomie Password</h2>
    <p>We received a request to reset your password.</p>
    <p>Click the link below to create a new password:</p>
    <a href="{reset_link}">Reset Password</a>
    <p>This link expires in 30 minutes.</p>
    <p>If you did not request this, please ignore this email.</p>
    """

    try:
        email_response = send_email(
            user["email"],
            "Reset Your Roomie Password",
            html_content
        )

        current_app.logger.info(
            "Password reset email response received: %s",
            email_response
        )

    except Exception:
        current_app.logger.exception(
            "Password reset email failed"
        )

        return jsonify({
            "success": False,
            "message": "Password reset email could not be sent. Please try again later."
        }), 503

    return jsonify({
        "success": True,
        "message": result["message"]
    }), 200


@auth_bp.route("/reset-password", methods=["POST"])
def reset_user_password():
    data = request.get_json() or {}

    token = data.get("token", "")
    new_password = data.get("new_password", "")

    if not isinstance(token, str) or not token.strip():
        return jsonify({
            "success": False,
            "message": "A valid reset token is required."
        }), 400

    if not isinstance(new_password, str) or len(new_password) < 8:
        return jsonify({
            "success": False,
            "message": "Password must contain at least 8 characters."
        }), 400

    result, status_code = reset_password(
        token,
        new_password
    )

    return jsonify(result), status_code


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():
    current_user_id = get_jwt_identity()

    try:
        user = User.query.get(int(current_user_id))

    except (ValueError, TypeError):
        return jsonify({
            "success": False,
            "message": "Invalid authentication token."
        }), 401

    if not user or not user.is_active:
        return jsonify({
            "success": False,
            "message": "User account not found or inactive."
        }), 401

    return jsonify({
        "success": True,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role
        }
    }), 200


@auth_bp.route("/logout", methods=["POST"])
@jwt_required()
def logout():
    token = get_jwt()
    user_id = int(get_jwt_identity())

    blocked_token = TokenBlocklist(
        jti=token["jti"]
    )

    try:
        db.session.add(blocked_token)
        db.session.commit()

    except Exception:
        db.session.rollback()
        raise

    log_activity(
        user_id=user_id,
        activity_type="logout",
        title="User Logged Out",
        description="You successfully logged out of your Roomie account."
    )

    return jsonify({
        "success": True,
        "message": "Successfully logged out."
    }), 200
