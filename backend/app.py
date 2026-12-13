from flask import Flask, render_template
from backend.auth.routes import auth

app = Flask(
    __name__,
    template_folder="../frontend/templates",
    static_folder="../frontend/static"
)

app.register_blueprint(auth)

@app.route("/")
def login_page():
    return render_template("login.html")

if __name__ == "__main__":
    app.run(debug=True)