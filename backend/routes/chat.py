from flask import Blueprint, jsonify, request

from services.factory import get_ai_provider


chat_bp = Blueprint(
    "chat",
    __name__,
    url_prefix="/api/chat"
)


@chat_bp.route("/", methods=["POST"])
def chat():

    try:
        data = request.get_json(silent=True)

        if not data:
            return jsonify({
                "success": False,
                "error": "Request body is required"
            }), 400

        message = str(data.get("message", "")).strip()

        if not message:
            return jsonify({
                "success": False,
                "error": "Message is required"
            }), 400

        answer = get_ai_provider().generate_chat_response(message)

        return jsonify({
            "success": True,
            "answer": answer
        })

    except Exception as exc:
        return jsonify({
            "success": False,
            "error": str(exc)
        }), 500
