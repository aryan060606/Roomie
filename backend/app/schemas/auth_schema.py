
from marshmallow import Schema, fields, validate, validates, validates_schema, ValidationError


class RegisterSchema(Schema):
    full_name = fields.String(
        required=True,
        validate=validate.Length(min=2, max=100)
    )

    email = fields.Email(
        required=True,
        validate=validate.Length(max=120)
    )

    password = fields.String(
        required=True,
        load_only=True,
        validate=validate.Length(min=8)
    )

    confirm_password = fields.String(
        required=True,
        load_only=True
    )

    role = fields.String(
        required=True,
        validate=validate.OneOf(["tenant", "owner"])
    )

    @validates_schema
    def validate_passwords(self, data, **kwargs):
        if data.get("password") != data.get("confirm_password"):
            raise ValidationError({
                "confirm_password": ["Passwords do not match."]
            })


class LoginSchema(Schema):
    email = fields.Email(
        required=True
    )

    password = fields.String(
        required=True,
        load_only=True
    )
