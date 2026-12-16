from flask import Blueprint, request, jsonify, session
from sqlalchemy import text
from backend.database.connection import db

# Create Blueprint BEFORE defining routes
auth = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip()
    password = data.get("password", "")
    login_mode = data.get("login_mode", "")

    if not email or not password:
        return jsonify({"message": "Enter email and password"}), 400

    if login_mode not in ("admin", "user"):
        return jsonify({"message": "Invalid login mode"}), 400

    table = "admin" if login_mode == "admin" else "user"
    role = "admin" if login_mode == "admin" else "customer"

    try:
        query = text(f"""
            SELECT Email, Password
            FROM `{table}`
            WHERE Email = :email
            LIMIT 1
        """)

        with db.engine.connect() as connection:
            account = connection.execute(
                query, {"email": email}
            ).mappings().first()

        if not account or account["Password"] != password:
            return jsonify({"message": "Invalid email or password"}), 401

        session.clear()
        session["email"] = account["Email"]
        session["role"] = role

        return jsonify({
            "message": "Login successful",
            "user": {
                "email": account["Email"],
                "role": role
            }
        }), 200

    except Exception as e:
        print("Login error:", e)
        return jsonify({"message": "Server error"}), 500


@auth.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"}), 200