
import click

from app import db
from app.models.user import User


@click.command("create-admin")
def create_admin():
    full_name = click.prompt("Enter admin full name").strip()
    email = click.prompt("Enter admin email").strip().lower()

    if not full_name or len(full_name) < 2:
        raise click.ClickException("Full name must contain at least 2 characters.")

    if User.query.filter_by(email=email).first():
        raise click.ClickException("An account with this email already exists.")

    password = click.prompt("Enter admin password", hide_input=True)
    confirm_password = click.prompt("Confirm admin password", hide_input=True)

    if len(password) < 8:
        raise click.ClickException("Password must contain at least 8 characters.")

    if password != confirm_password:
        raise click.ClickException("Passwords do not match.")

    admin = User(
        full_name=full_name,
        email=email,
        role="admin",
        is_active=True,
        email_verified=True
    )

    admin.set_password(password)

    try:
        db.session.add(admin)
        db.session.commit()
        click.echo("Admin account created successfully.")
    except Exception:
        db.session.rollback()
        raise click.ClickException("Admin account creation failed.")
