
import os
import uuid

from flask import Blueprint, jsonify, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.property_service import (
    create_property,
    get_owner_properties,
    get_owner_dashboard,
    get_property_details,
    update_property,
    delete_property,
    add_property_amenities,
    get_property_amenities,
    delete_property_amenity,
    update_property_amenities,
    add_property_image,
    add_uploaded_property_image,
    get_property_images,
    delete_property_image,
    set_primary_property_image,
    browse_properties,
    save_property,
    unsave_property,
    get_saved_properties,
    create_property_application,
    get_tenant_applications,
    get_tenant_application_details,
    get_property_applications,
    update_application_status,
)

property_bp = Blueprint(
    "property",
    __name__,
    url_prefix="/api/properties"
)


@property_bp.route("/", methods=["POST"])
@jwt_required()
def create_property_route():
    owner_id = int(get_jwt_identity())
    property_data = request.get_json()

    if not isinstance(property_data, dict) or not property_data:
        return jsonify({
            "success": False,
            "message": "Valid property data is required."
        }), 400

    response, status_code = create_property(
        owner_id,
        property_data
    )

    return jsonify(response), status_code


@property_bp.route("/", methods=["GET"])
@jwt_required()
def get_owner_properties_route():
    owner_id = int(get_jwt_identity())

    response, status_code = get_owner_properties(owner_id)

    return jsonify(response), status_code


@property_bp.route("/owner/dashboard", methods=["GET"])
@jwt_required()
def owner_dashboard_route():
    owner_id = int(get_jwt_identity())

    response, status_code = get_owner_dashboard(owner_id)

    return jsonify(response), status_code


@property_bp.route("/<int:property_id>", methods=["GET"])
@jwt_required()
def get_property_details_route(property_id):
    user_id = int(get_jwt_identity())

    response, status_code = get_property_details(
        property_id,
        user_id
    )

    return jsonify(response), status_code


@property_bp.route("/<int:property_id>", methods=["PUT"])
@jwt_required()
def update_property_route(property_id):
    owner_id = int(get_jwt_identity())
    property_data = request.get_json()

    if not isinstance(property_data, dict) or not property_data:
        return jsonify({
            "success": False,
            "message": "Valid property data is required."
        }), 400

    response, status_code = update_property(
        owner_id,
        property_id,
        property_data
    )

    return jsonify(response), status_code


@property_bp.route("/<int:property_id>", methods=["DELETE"])
@jwt_required()
def delete_property_route(property_id):
    owner_id = int(get_jwt_identity())

    response, status_code = delete_property(
        owner_id,
        property_id
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/amenities",
    methods=["POST"]
)
@jwt_required()
def add_property_amenities_route(property_id):
    owner_id = int(get_jwt_identity())
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Valid request data is required."
        }), 400

    amenities = data.get("amenities")

    response, status_code = add_property_amenities(
        owner_id,
        property_id,
        amenities
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/amenities",
    methods=["GET"]
)
@jwt_required()
def get_property_amenities_route(property_id):
    response, status_code = get_property_amenities(
        property_id
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/amenities/<int:amenity_id>",
    methods=["DELETE"]
)
@jwt_required()
def delete_property_amenity_route(property_id, amenity_id):
    owner_id = int(get_jwt_identity())

    response, status_code = delete_property_amenity(
        owner_id,
        property_id,
        amenity_id
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/amenities",
    methods=["PUT"]
)
@jwt_required()
def update_property_amenities_route(property_id):
    owner_id = int(get_jwt_identity())
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Valid request data is required."
        }), 400

    amenities = data.get("amenities")

    response, status_code = update_property_amenities(
        owner_id,
        property_id,
        amenities
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/images",
    methods=["POST"]
)
@jwt_required()
def add_property_image_route(property_id):
    owner_id = int(get_jwt_identity())

    if request.files.get("image"):
        image = request.files["image"]

        if not image.filename:
            return jsonify({
                "success": False,
                "message": "Please select an image file."
            }), 400

        image_signature = image.stream.read(12)
        image.stream.seek(0)

        if image_signature.startswith(b"\xff\xd8\xff"):
            extension = "jpg"
        elif image_signature.startswith(
            b"\x89PNG\r\n\x1a\n"
        ):
            extension = "png"
        elif (
            image_signature.startswith(b"RIFF")
            and image_signature[8:12] == b"WEBP"
        ):
            extension = "webp"
        else:
            return jsonify({
                "success": False,
                "message": "Only valid JPEG, PNG, and WebP images are allowed."
            }), 400

        filename = f"{uuid.uuid4().hex}.{extension}"

        upload_folder = current_app.config["UPLOAD_FOLDER"]

        os.makedirs(
            upload_folder,
            exist_ok=True
        )

        file_path = os.path.join(
            upload_folder,
            filename
        )

        image_path = f"/uploads/properties/{filename}"

        image.save(file_path)

        try:
            response, status_code = add_uploaded_property_image(
                owner_id,
                property_id,
                image_path
            )

            if status_code >= 400:
                if os.path.exists(file_path):
                    os.remove(file_path)

            return jsonify(response), status_code

        except Exception:
            if os.path.exists(file_path):
                os.remove(file_path)
            raise

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "An image file or valid image URL is required."
        }), 400

    image_url = data.get("image_url")

    response, status_code = add_property_image(
        owner_id,
        property_id,
        image_url
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/images",
    methods=["GET"]
)
@jwt_required()
def get_property_images_route(property_id):
    response, status_code = get_property_images(
        property_id
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/images/<int:image_id>",
    methods=["DELETE"]
)
@jwt_required()
def delete_property_image_route(property_id, image_id):
    owner_id = int(get_jwt_identity())

    response, status_code = delete_property_image(
        owner_id,
        property_id,
        image_id
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/images/<int:image_id>/primary",
    methods=["PUT"]
)
@jwt_required()
def set_primary_property_image_route(property_id, image_id):
    owner_id = int(get_jwt_identity())

    response, status_code = set_primary_property_image(
        owner_id,
        property_id,
        image_id
    )

    return jsonify(response), status_code


@property_bp.route("/browse", methods=["GET"])
def browse_properties_route():
    filters = {
        "search": request.args.get("search", ""),
        "city": request.args.get("city", ""),
        "state": request.args.get("state", ""),
        "property_type": request.args.get("property_type", ""),
        "gender_preference": request.args.get("gender_preference", ""),
        "min_rent": request.args.get("min_rent"),
        "max_rent": request.args.get("max_rent"),
        "bedrooms": request.args.get("bedrooms"),
        "sort_by": request.args.get("sort_by", "newest"),
        "page": request.args.get("page", 1),
        "per_page": request.args.get("per_page", 10)
    }

    response, status_code = browse_properties(filters)

    return jsonify(response), status_code


@property_bp.route("/saved/<int:property_id>", methods=["POST"])
@jwt_required()
def save_property_route(property_id):
    tenant_id = int(get_jwt_identity())

    response, status_code = save_property(
        tenant_id,
        property_id
    )

    return jsonify(response), status_code


@property_bp.route("/saved/<int:property_id>", methods=["DELETE"])
@jwt_required()
def unsave_property_route(property_id):
    tenant_id = int(get_jwt_identity())

    response, status_code = unsave_property(
        tenant_id,
        property_id
    )

    return jsonify(response), status_code


@property_bp.route("/saved", methods=["GET"])
@jwt_required()
def get_saved_properties_route():
    tenant_id = int(get_jwt_identity())

    response, status_code = get_saved_properties(tenant_id)

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/applications",
    methods=["POST"]
)
@jwt_required()
def submit_property_application(property_id):
    tenant_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    message = data.get("message")

    response, status_code = create_property_application(
        tenant_id=tenant_id,
        property_id=property_id,
        message=message
    )

    return jsonify(response), status_code


@property_bp.route("/applications/my", methods=["GET"])
@jwt_required()
def my_property_applications():
    tenant_id = int(get_jwt_identity())

    response, status_code = get_tenant_applications(tenant_id)

    return jsonify(response), status_code


@property_bp.route(
    "/applications/<int:application_id>",
    methods=["GET"]
)
@jwt_required()
def tenant_application_details(application_id):
    tenant_id = int(get_jwt_identity())

    response, status_code = get_tenant_application_details(
        tenant_id=tenant_id,
        application_id=application_id
    )

    return jsonify(response), status_code


@property_bp.route(
    "/<int:property_id>/applications",
    methods=["GET"]
)
@jwt_required()
def property_applications(property_id):
    owner_id = int(get_jwt_identity())

    response, status_code = get_property_applications(
        owner_id=owner_id,
        property_id=property_id
    )

    return jsonify(response), status_code


@property_bp.route(
    "/applications/<int:application_id>/status",
    methods=["PUT"]
)
@jwt_required()
def change_application_status(application_id):
    owner_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    status = data.get("status")

    response, status_code = update_application_status(
        owner_id=owner_id,
        application_id=application_id,
        status=status
    )

    return jsonify(response), status_code
