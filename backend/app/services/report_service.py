
from sqlalchemy.orm import aliased

from app import db
from app.models.user import User
from app.models.property import Property
from app.models.report import Report


def submit_report(reporter_id, report_data):
    if not isinstance(report_data, dict):
        return {
            "success": False,
            "message": "Invalid report data."
        }, 400

    reporter = User.query.get(reporter_id)

    if not reporter:
        return {
            "success": False,
            "message": "Reporter account not found."
        }, 404

    if reporter.role not in ["tenant", "owner"]:
        return {
            "success": False,
            "message": "Only tenants and owners can submit reports."
        }, 403

    report_type = report_data.get("report_type")
    subject = report_data.get("subject")
    description = report_data.get("description")

    reported_user_id = report_data.get("reported_user_id")
    property_id = report_data.get("property_id")

    if not isinstance(report_type, str) or not report_type.strip():
        return {
            "success": False,
            "message": "Report type is required."
        }, 400

    if len(report_type.strip()) > 50:
        return {
            "success": False,
            "message": "Report type cannot exceed 50 characters."
        }, 400

    if not isinstance(subject, str) or not subject.strip():
        return {
            "success": False,
            "message": "Report subject is required."
        }, 400

    if len(subject.strip()) > 200:
        return {
            "success": False,
            "message": "Report subject cannot exceed 200 characters."
        }, 400

    if not isinstance(description, str) or not description.strip():
        return {
            "success": False,
            "message": "Report description is required."
        }, 400

    if len(description.strip()) > 5000:
        return {
            "success": False,
            "message": "Report description cannot exceed 5000 characters."
        }, 400

    if reported_user_id is not None and property_id is not None:
        return {
            "success": False,
            "message": "A report must target either a user or a property, not both."
        }, 400

    if reported_user_id is None and property_id is None:
        return {
            "success": False,
            "message": "Either reported_user_id or property_id is required."
        }, 400

    if reported_user_id is not None:
        if isinstance(reported_user_id, bool) or not isinstance(reported_user_id, int) or reported_user_id <= 0:
            return {
                "success": False,
                "message": "Invalid reported user ID."
            }, 400

        if reported_user_id == reporter_id:
            return {
                "success": False,
                "message": "You cannot report yourself."
            }, 400

        reported_user = User.query.get(reported_user_id)

        if not reported_user:
            return {
                "success": False,
                "message": "Reported user not found."
            }, 404

    if property_id is not None:
        if isinstance(property_id, bool) or not isinstance(property_id, int) or property_id <= 0:
            return {
                "success": False,
                "message": "Invalid property ID."
            }, 400

        property_record = Property.query.get(property_id)

        if not property_record:
            return {
                "success": False,
                "message": "Property not found."
            }, 404

    report = Report(
        reporter_id=reporter_id,
        reported_user_id=reported_user_id,
        property_id=property_id,
        report_type=report_type.strip(),
        subject=subject.strip(),
        description=description.strip(),
        priority="Medium",
        status="Pending"
    )

    try:
        db.session.add(report)
        db.session.commit()

        return {
            "success": True,
            "message": "Report submitted successfully.",
            "report": {
                "id": report.id,
                "report_type": report.report_type,
                "subject": report.subject,
                "priority": report.priority,
                "status": report.status,
                "created_at": report.created_at.isoformat()
            }
        }, 201

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Something went wrong while submitting the report."
        }, 500


def get_all_reports():
    reporter_alias = aliased(User)
    reported_user_alias = aliased(User)
    property_alias = aliased(Property)

    try:
        report_records = (
            db.session.query(
                Report,
                reporter_alias,
                reported_user_alias,
                property_alias
            )
            .outerjoin(
                reporter_alias,
                Report.reporter_id == reporter_alias.id
            )
            .outerjoin(
                reported_user_alias,
                Report.reported_user_id == reported_user_alias.id
            )
            .outerjoin(
                property_alias,
                Report.property_id == property_alias.id
            )
            .order_by(Report.created_at.desc())
            .all()
        )

        reports = []

        for report, reporter, reported_user, property_obj in report_records:
            reports.append({
                "id": report.id,
                "reporter": {
                    "id": reporter.id,
                    "full_name": reporter.full_name,
                    "email": reporter.email
                } if reporter else None,
                "reported_user": {
                    "id": reported_user.id,
                    "full_name": reported_user.full_name,
                    "email": reported_user.email
                } if reported_user else None,
                "property": {
                    "id": property_obj.id,
                    "title": property_obj.title,
                    "address": property_obj.address,
                    "city": property_obj.city,
                    "state": property_obj.state
                } if property_obj else None,
                "report_type": report.report_type,
                "subject": report.subject,
                "description": report.description,
                "priority": report.priority,
                "status": report.status,
                "admin_notes": report.admin_notes,
                "created_at": (
                    report.created_at.isoformat()
                    if report.created_at else None
                ),
                "updated_at": (
                    report.updated_at.isoformat()
                    if report.updated_at else None
                )
            })

        return {
            "success": True,
            "message": "Reports fetched successfully.",
            "total": len(reports),
            "reports": reports
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to fetch reports."
        }, 500


def get_report_by_id(report_id):
    reporter_alias = aliased(User)
    reported_user_alias = aliased(User)
    property_alias = aliased(Property)

    try:
        report_record = (
            db.session.query(
                Report,
                reporter_alias,
                reported_user_alias,
                property_alias
            )
            .outerjoin(
                reporter_alias,
                Report.reporter_id == reporter_alias.id
            )
            .outerjoin(
                reported_user_alias,
                Report.reported_user_id == reported_user_alias.id
            )
            .outerjoin(
                property_alias,
                Report.property_id == property_alias.id
            )
            .filter(Report.id == report_id)
            .first()
        )

        if not report_record:
            return {
                "success": False,
                "message": "Report not found."
            }, 404

        report, reporter, reported_user, property_obj = report_record

        report_data = {
            "id": report.id,
            "reporter": {
                "id": reporter.id,
                "full_name": reporter.full_name,
                "email": reporter.email
            } if reporter else None,
            "reported_user": {
                "id": reported_user.id,
                "full_name": reported_user.full_name,
                "email": reported_user.email
            } if reported_user else None,
            "property": {
                "id": property_obj.id,
                "title": property_obj.title,
                "address": property_obj.address,
                "city": property_obj.city,
                "state": property_obj.state
            } if property_obj else None,
            "report_type": report.report_type,
            "subject": report.subject,
            "description": report.description,
            "priority": report.priority,
            "status": report.status,
            "admin_notes": report.admin_notes,
            "created_at": (
                report.created_at.isoformat()
                if report.created_at else None
            ),
            "updated_at": (
                report.updated_at.isoformat()
                if report.updated_at else None
            )
        }

        return {
            "success": True,
            "message": "Report details fetched successfully.",
            "report": report_data
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to fetch report details."
        }, 500


def update_report(report_id, update_data):
    if not isinstance(update_data, dict) or not update_data:
        return {
            "success": False,
            "message": "Valid update data is required."
        }, 400

    allowed_fields = {"status", "priority", "admin_notes"}

    if not set(update_data.keys()).issubset(allowed_fields):
        return {
            "success": False,
            "message": "Invalid update field provided."
        }, 400

    report = Report.query.get(report_id)

    if not report:
        return {
            "success": False,
            "message": "Report not found."
        }, 404

    if "status" in update_data:
        status = update_data["status"]

        allowed_statuses = [
            "Pending",
            "In Review",
            "Resolved",
            "Dismissed"
        ]

        if not isinstance(status, str) or status.strip() not in allowed_statuses:
            return {
                "success": False,
                "message": "Invalid report status."
            }, 400

        report.status = status.strip()

    if "priority" in update_data:
        priority = update_data["priority"]

        allowed_priorities = ["Low", "Medium", "High"]

        if not isinstance(priority, str) or priority.strip() not in allowed_priorities:
            return {
                "success": False,
                "message": "Invalid report priority."
            }, 400

        report.priority = priority.strip()

    if "admin_notes" in update_data:
        admin_notes = update_data["admin_notes"]

        if admin_notes is not None and not isinstance(admin_notes, str):
            return {
                "success": False,
                "message": "Admin notes must be text."
            }, 400

        report.admin_notes = admin_notes.strip() if admin_notes else None

    try:
        db.session.commit()

        return {
            "success": True,
            "message": "Report updated successfully.",
            "report": {
                "id": report.id,
                "status": report.status,
                "priority": report.priority,
                "admin_notes": report.admin_notes,
                "updated_at": report.updated_at.isoformat()
            }
        }, 200

    except Exception:
        db.session.rollback()

        return {
            "success": False,
            "message": "Failed to update report."
        }, 500

