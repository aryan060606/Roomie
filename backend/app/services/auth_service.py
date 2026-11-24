
import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy.exc import IntegrityError

from app import db
from app.models.user import User
from app.models.tenant_profile import TenantProfile
from app.models.owner_profile import OwnerProfile
from app.services.activity_service import log_activity


def register_user(user_data):
    email = user_data["email"].strip().lower()

    existing_user = User.query.filter_by(email=email).first()

    if existing_user:
        return {
            "success": False,
            "message": "An account with this email already exists."
        }, 409

    try:
        verification_token = secrets.token_urlsafe(32)

        hashed_token = hashlib.sha256(
            verification_token.encode("utf-8")
        ).hexdigest()

        user = User(
            full_name=user_data["full_name"].strip(),
            email=email,
            role=user_data["role"],
            is_active=True,
            email_verified=False,
            email_verification_token=hashed_token,
            email_verification_expires_at=(
                datetime.now(timezone.utc).replace(tzinfo=None)
                + timedelta(hours=24)
            )
        )

        user.set_password(user_data["password"])

        db.session.add(user)
        db.session.flush()

        if user.role == "tenant":
            profile = TenantProfile(user_id=user.id)

        elif user.role == "owner":
            profile = OwnerProfile(user_id=user.id)

        else:
            db.session.rollback()

            return {
                "success": False,
                "message": "Invalid user role."
            }, 400

        db.session.add(profile)
        db.session.commit()

        # Log successful registration
        log_activity(
            user_id=user.id,
            activity_type="registration",
            title="Account Registered",
            description="Your Roomie account was successfully created."
        )

        return {
            "success": True,
            "message": "Registration successful. Please verify your email.",
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role
            },
            "verification_token": verification_token
        }, 201

    except IntegrityError:
        db.session.rollback()

        return {
            "success": False,
            "message": "An account with this email already exists."
        }, 409

    except Exception:
        db.session.rollback()
        raise


def login_user(email, password):
    email = email.strip().lower()

    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return {
            "success": False,
            "message": "Invalid email or password."
        }, 401

    if not user.is_active:
        return {
            "success": False,
            "message": "This account is inactive."
        }, 403

    if not user.email_verified:
        return {
            "success": False,
            "message": "Please verify your email before logging in."
        }, 403

    # Log successful login
    log_activity(
        user_id=user.id,
        activity_type="login",
        title="User Logged In",
        description="You successfully logged into your Roomie account."
    )

    return {
        "success": True,
        "message": "Login successful.",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role
        }
    }, 200


def verify_email(token):
    if not token:
        return {
            "success": False,
            "message": "Verification token is required."
        }, 400

    hashed_token = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    user = User.query.filter_by(
        email_verification_token=hashed_token
    ).first()

    if not user:
        return {
            "success": False,
            "message": "Invalid verification token."
        }, 400

    current_time = datetime.now(timezone.utc).replace(tzinfo=None)

    if (
        not user.email_verification_expires_at
        or user.email_verification_expires_at <= current_time
    ):
        user.email_verification_token = None
        user.email_verification_expires_at = None
        db.session.commit()

        return {
            "success": False,
            "message": "Verification link has expired. Please request a new one."
        }, 400

    user.email_verified = True
    user.email_verification_token = None
    user.email_verification_expires_at = None

    try:
        db.session.commit()

        # Log successful email verification
        log_activity(
            user_id=user.id,
            activity_type="email_verification",
            title="Email Verified",
            description="Your email address was successfully verified."
        )

    except Exception:
        db.session.rollback()
        raise

    return {
        "success": True,
        "message": "Email verified successfully. You can now log in."
    }, 200


def resend_verification_email(email):
    email = email.strip().lower()

    user = User.query.filter_by(email=email).first()

    if not user:
        return {
            "success": True,
            "message": "If the account requires verification, a new email will be sent."
        }, 200

    if user.email_verified:
        return {
            "success": True,
            "message": "If the account requires verification, a new email will be sent."
        }, 200

    verification_token = secrets.token_urlsafe(32)

    hashed_token = hashlib.sha256(
        verification_token.encode("utf-8")
    ).hexdigest()

    user.email_verification_token = hashed_token

    user.email_verification_expires_at = (
        datetime.now(timezone.utc).replace(tzinfo=None)
        + timedelta(hours=24)
    )

    try:
        db.session.commit()

    except Exception:
        db.session.rollback()
        raise

    return {
        "success": True,
        "message": "A new verification token has been generated.",
        "user": {
            "id": user.id,
            "email": user.email
        },
        "verification_token": verification_token
    }, 200


def request_password_reset(email):
    email = email.strip().lower()

    user = User.query.filter_by(email=email).first()

    response = {
        "success": True,
        "message": "If an eligible account exists, a password reset email will be sent."
    }

    if not user or not user.is_active or not user.email_verified:
        return response, 200

    reset_token = secrets.token_urlsafe(32)

    hashed_token = hashlib.sha256(
        reset_token.encode("utf-8")
    ).hexdigest()

    user.password_reset_token_hash = hashed_token

    user.password_reset_expires_at = (
        datetime.now(timezone.utc).replace(tzinfo=None)
        + timedelta(minutes=30)
    )

    try:
        db.session.commit()

    except Exception:
        db.session.rollback()
        raise

    return {
        **response,
        "user": {
            "id": user.id,
            "email": user.email
        },
        "reset_token": reset_token
    }, 200


def reset_password(token, new_password):
    if not token or not new_password:
        return {
            "success": False,
            "message": "Reset token and new password are required."
        }, 400

    hashed_token = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    user = User.query.filter_by(
        password_reset_token_hash=hashed_token
    ).first()

    if not user:
        return {
            "success": False,
            "message": "Invalid or expired password reset link."
        }, 400

    current_time = datetime.now(timezone.utc).replace(tzinfo=None)

    if (
        not user.password_reset_expires_at
        or user.password_reset_expires_at <= current_time
    ):
        user.password_reset_token_hash = None
        user.password_reset_expires_at = None

        db.session.commit()

        return {
            "success": False,
            "message": "Password reset link has expired. Please request a new one."
        }, 400

    user.set_password(new_password)
    user.password_reset_token_hash = None
    user.password_reset_expires_at = None

    try:
        db.session.commit()

        # Log successful password reset
        log_activity(
            user_id=user.id,
            activity_type="password_reset",
            title="Password Reset",
            description="Your account password was successfully reset."
        )

    except Exception:
        db.session.rollback()
        raise

    return {
        "success": True,
        "message": "Password reset successful. You can now log in with your new password."
    }, 200
