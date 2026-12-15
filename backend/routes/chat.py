from flask import Blueprint, current_app, jsonify, request

from services.factory import get_ai_provider

chat_bp = Blueprint("chat", __name__, url_prefix="/api/chat")


@chat_bp.route("/", methods=["POST"])
def chat():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(success=False, error="A JSON request body is required."), 400

    message = data.get("message")
    if not isinstance(message, str) or not message.strip():
        return jsonify(success=False, error="Message is required."), 400
    if len(message) > 8000:
        return jsonify(success=False, error="Message is too long."), 400

    try:
        answer = get_ai_provider().generate_chat_response(message.strip())
        if not isinstance(answer, str) or not answer.strip():
            return jsonify(success=False, error="The AI returned no answer. Please retry."), 502
        return jsonify(success=True, answer=answer)
    except Exception:
        current_app.logger.warning("Chat provider request failed")
        return jsonify(success=False, error="The AI service is temporarily unavailable. Please retry."), 502
