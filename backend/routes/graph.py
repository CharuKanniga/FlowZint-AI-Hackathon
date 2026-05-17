from flask import Blueprint, request, jsonify
from utils.gemini_helper import generate_graph

graph_bp = Blueprint('graph', __name__)

@graph_bp.route('/graph', methods=['POST'])
def get_graph():
    """
    Receives a list of concepts + summaries and uses Gemini to generate graph nodes/edges.
    Body: { "concepts": [...], "summaries": [...] }
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    concepts = data.get("concepts", [])
    summaries = data.get("summaries", [])

    if not concepts:
        return jsonify({"error": "No concepts provided"}), 400

    print(f"[DEBUG] Generating graph for {len(concepts)} concepts.")
    result = generate_graph(concepts, summaries)

    if "error" in result:
        return jsonify({"error": result["error"]}), 500

    return jsonify(result["data"]), 200
