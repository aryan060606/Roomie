
import os

from flask import Flask, send_from_directory
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy

from app.config import config_by_name

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
bcrypt = Bcrypt()


def create_app():
    app = Flask(__name__)

    environment = os.getenv("FLASK_ENV", "development")

    app.config.from_object(
        config_by_name.get(
            environment,
            config_by_name["development"]
        )
    )

    os.makedirs(
        app.config["UPLOAD_FOLDER"],
        exist_ok=True
    )

    @app.route("/uploads/properties/<path:filename>")
    def uploaded_property_image(filename):
        return send_from_directory(
            app.config["UPLOAD_FOLDER"],
            filename
        )

    db.init_app(app)
    jwt.init_app(app)
    bcrypt.init_app(app)

    from app import models
    from app.models.token_blocklist import TokenBlocklist
    from app.commands import create_admin

    migrate.init_app(app, db)

    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload):
        return db.session.query(TokenBlocklist.id).filter_by(
            jti=jwt_payload["jti"]
        ).first() is not None

    from app.routes.auth_routes import auth_bp
    from app.routes.profile_routes import profile_bp
    from app.routes.property_routes import property_bp
    from app.routes.admin_routes import admin_bp
    from app.routes.roommate_routes import roommate_bp
    from app.routes.message_routes import message_bp
    from app.routes.report_routes import report_bp
    from app.routes.activity_routes import activity_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(property_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(roommate_bp)
    app.register_blueprint(message_bp)
    app.register_blueprint(report_bp)
    app.register_blueprint(activity_bp)

    app.cli.add_command(create_admin)

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    return app
