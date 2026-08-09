from flask import Flask, render_template
from flask_cors import CORS

from config.settings import DEBUG, HOST, PORT
from routes.analyze import analyze_bp
from routes.chat import chat_bp


def create_app():
    app = Flask(__name__)

    CORS(app)

    app.register_blueprint(chat_bp)
    app.register_blueprint(analyze_bp)

    @app.route("/", methods=["GET"])
    def home():
        return render_template("index.html")

    @app.get("/api/health")
    def health():
        return {
            "success": True,
            "status": "Crop AI backend is running"
        }

    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        host=HOST,
        port=PORT,
        debug=DEBUG
    )
