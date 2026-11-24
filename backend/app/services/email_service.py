import smtplib

from email.message import EmailMessage
from flask import current_app


def send_email(to_email, subject, html_content):
    mail_server = current_app.config.get("MAIL_SERVER")
    mail_port = current_app.config.get("MAIL_PORT")
    mail_username = current_app.config.get("MAIL_USERNAME")
    mail_password = current_app.config.get("MAIL_PASSWORD")
    mail_from = current_app.config.get("MAIL_FROM") or mail_username
    mail_use_tls = current_app.config.get("MAIL_USE_TLS", True)

    if not all([mail_server, mail_port, mail_username, mail_password, mail_from]):
        raise ValueError("Email configuration is missing.")

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = mail_from
    message["To"] = to_email
    message.set_content("Please view this email in an HTML-compatible email client.")
    message.add_alternative(html_content, subtype="html")

    with smtplib.SMTP(mail_server, mail_port) as server:
        if mail_use_tls:
            server.starttls()

        server.login(mail_username, mail_password)
        server.send_message(message)

    return True