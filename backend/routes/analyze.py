from flask import Blueprint, jsonify, request

from services.factory import get_ai_provider


analyze_bp = Blueprint(
    "analyze",
    __name__,
    url_prefix="/api/analyze"
)


@analyze_bp.route("/", methods=["POST"])
def analyze():

    try:
        if "image" not in request.files:
            return jsonify({
                "success": False,
                "error": "Image is required"
            }), 400

        image = request.files["image"]

        if image.filename == "":
            return jsonify({
                "success": False,
                "error": "No image selected"
            }), 400

        image_bytes = image.read()

        if not image_bytes:
            return jsonify({
                "success": False,
                "error": "Uploaded image is empty"
            }), 400

        mime_type = image.mimetype or "image/jpeg"

        result = get_ai_provider().analyze_plant_image(
            image_bytes=image_bytes,
            mime_type=mime_type
        )

        return jsonify({
            "success": True,
            "result": result
        })

    except Exception as exc:
        return jsonify({
            "success": False,
            "error": str(exc)
        }), 500
