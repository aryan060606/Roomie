
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.report_service import submit_report, get_all_reports
from app.utils.decorators import admin_required


report_bp = Blueprint("report", __name__, url_prefix="/api/reports")


# Submit a new report
@report_bp.route("/", methods=["POST"])
@jwt_required()
def create_report():
    reporter_id = int(get_jwt_identity())

    report_data = request.get_json(silent=True) or {}

    response, status_code = submit_report(
        reporter_id,
        report_data
    )

    return jsonify(response), status_code


# Admin: Get all reports
@report_bp.route("/admin", methods=["GET"])
@admin_required
def fetch_all_reports():
    response, status_code = get_all_reports()

    return jsonify(response), status_code


from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.services.report_service import (
    submit_report,
    get_all_reports,
    get_report_by_id
)
from app.utils.decorators import admin_required


report_bp = Blueprint("report", __name__, url_prefix="/api/reports")



@report_bp.route("/", methods=["POST"])
@jwt_required()
def create_report():
    reporter_id = int(get_jwt_identity())

    report_data = request.get_json(silent=True) or {}

    response, status_code = submit_report(
        reporter_id,
        report_data
    )

    return jsonify(response), status_code


@report_bp.route("/admin", methods=["GET"])
@admin_required
def fetch_all_reports():
    response, status_code = get_all_reports()

    return jsonify(response), status_code



@report_bp.route("/admin/<int:report_id>", methods=["GET"])
@admin_required
def fetch_report_details(report_id):
    response, status_code = get_report_by_id(report_id)

    return jsonify(response), status_code



@report_bp.route("/admin/<int:report_id>", methods=["PUT"])
@admin_required
def update_report_details(report_id):
    from app.services.report_service import update_report

    update_data = request.get_json(silent=True) or {}

    response, status_code = update_report(
        report_id,
        update_data
    )

    return jsonify(response), status_code
