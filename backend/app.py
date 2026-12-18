
from flask import Flask, render_template, session, redirect, url_for
from backend.config import Config
from backend.database.connection import db
from backend.employees.routes import employee_bp
from backend.auth.routes import auth

app = Flask(
    __name__,
    template_folder="../frontend/templates",
    static_folder="../frontend/static"
)
app.register_blueprint(
    employee_bp,
    url_prefix="/api/employees"
)
app.config.from_object(Config)
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

db.init_app(app)
app.register_blueprint(auth)


@app.route("/")
def login_page():
    return render_template("login.html")


@app.route("/admin/dashboard")
def admin_dashboard():
    if session.get("role") != "admin":
        return redirect(url_for("login_page"))

    return render_template("admin/dashboard.html");

@app.route('/admin/employees')
def employee_page():
    if session.get("role") != "admin":
        return redirect(url_for("login_page"))

    return render_template("admin/employees.html")

@app.route("/db-check")
def db_check():
    from sqlalchemy import text

    with db.engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return "MySQL connection successful!"

@app.route("/user/home")
def user_home():
    if session.get("role") != "customer":
        return redirect(url_for("login_page"))

    return render_template("user/home.html")

if __name__ == "__main__":
    app.run(debug=True)
