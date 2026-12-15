from flask import Flask, jsonify, render_template

from config.settings import DEBUG, HOST, PORT
from routes.analyze import analyze_bp
from routes.chat import chat_bp


def create_app():
    app = Flask(__name__)
    # Allow multipart framing in addition to the 10 MiB individual image limit.
    app.config["MAX_CONTENT_LENGTH"] = 11 * 1024 * 1024
    app.register_blueprint(chat_bp)
    app.register_blueprint(analyze_bp)

    @app.errorhandler(413)
    def too_large(_error):
        return jsonify(success=False, error="Request is too large. Image limit is 10 MB."), 413

    @app.route("/", methods=["GET"])
    def home():
        return render_template("index.html")

    @app.get("/api/health")
    def health():
        return {"success": True, "status": "Crop AI backend is running"}

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host=HOST, port=PORT, debug=DEBUG)
