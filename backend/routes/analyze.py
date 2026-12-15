from io import BytesIO
import warnings

from flask import Blueprint, current_app, jsonify, request
from PIL import Image, ImageOps, UnidentifiedImageError

from services.factory import get_ai_provider

analyze_bp = Blueprint("analyze", __name__, url_prefix="/api/analyze")
MAX_BYTES = 10 * 1024 * 1024
MAX_PIXELS = 25_000_000
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}


@analyze_bp.route("/", methods=["POST"])
def analyze():
    image = request.files.get("image")
    if image is None or not image.filename:
        return jsonify(success=False, error="Please select an image."), 400

    raw = image.stream.read(MAX_BYTES + 1)
    if not raw:
        return jsonify(success=False, error="Uploaded image is empty."), 400
    if len(raw) > MAX_BYTES:
        return jsonify(success=False, error="Image must be no larger than 10 MB."), 413

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(raw)) as source:
                if source.format not in ALLOWED_FORMATS:
                    return jsonify(success=False, error="Use a JPG, PNG or WEBP image."), 415
                if source.width * source.height > MAX_PIXELS:
                    return jsonify(success=False, error="Image resolution is too large (maximum 25 megapixels)."), 400
                source.verify()
            with Image.open(BytesIO(raw)) as source:
                normalized = ImageOps.exif_transpose(source).convert("RGB")
                normalized.thumbnail((2048, 2048))
                cleaned = BytesIO()
                normalized.save(cleaned, format="JPEG", quality=90)
    except (UnidentifiedImageError, OSError, ValueError, SyntaxError,
            Image.DecompressionBombError, Image.DecompressionBombWarning):
        return jsonify(success=False, error="This image is invalid or damaged. Try another photo."), 400

    try:
        result = get_ai_provider().analyze_plant_image(
            image_bytes=cleaned.getvalue(), mime_type="image/jpeg"
        )
        if not isinstance(result, str) or not result.strip():
            return jsonify(success=False, error="The AI returned an empty analysis. Please retry."), 502
        return jsonify(success=True, result=result)
    except Exception:
        current_app.logger.warning("Plant analysis provider request failed")
        return jsonify(success=False, error="The AI service could not complete the analysis. Please retry."), 502
