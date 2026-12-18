
from flask import Blueprint, request, jsonify, session
from sqlalchemy import text
from backend.database.connection import db

# Create authentication blueprint
auth = Blueprint("auth", __name__, url_prefix="/api/auth")

@auth.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or request.form

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    try:
        query = text("""
            SELECT Email, Password
            FROM admin
            WHERE Email = :email AND Password = :password
        """)

        result = db.session.execute(
            query,
            {"email": email, "password": password}
        ).fetchone()

        if result:
            session["role"] = "admin"
            session["email"] = email

            return jsonify({
                "message": "Login successful",
                "role": "admin",
                "redirect": "/admin/dashboard"
            }), 200

        return jsonify({"message": "Invalid email or password"}), 401

    except Exception as e:
        db.session.rollback()
        print("Login error:", e)
        return jsonify({"message": "Database error"}), 500


@auth.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out successfully"}), 200
