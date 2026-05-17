from flask import Blueprint, request, jsonify
from utils.gemini_helper import ask_gemini, ask_gemini_with_context

# Create Blueprint for chat routes
chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/chat', methods=['POST'])
def chat():
    """
    Receives a message and optional knowledge context from the frontend.
    Input format: {"message": "...", "context": "...optional uploaded knowledge..."}
    Output format: {"reply": "..."} or {"error": "..."}
    """
    try:
        data = request.get_json()

        if not data or 'message' not in data:
            return jsonify({"error": "No message provided."}), 400

        user_message = data.get('message', '').strip()
        knowledge_context = data.get('context', '').strip()

        # Use context-aware if we have uploaded knowledge
        if knowledge_context:
            result = ask_gemini_with_context(user_message, knowledge_context)
        else:
            result = ask_gemini(user_message)

        if "error" in result:
            return jsonify(result), 500

        return jsonify(result), 200

    except Exception as e:
        print(f"Server error in /chat route: {e}")
        return jsonify({"error": "An internal server error occurred."}), 500
