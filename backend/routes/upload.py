import os
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from utils.pdf_reader import extract_text
from utils.gemini_helper import summarize_document

upload_bp = Blueprint('upload', __name__)

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
ALLOWED_EXTENSIONS = {'txt', 'pdf', 'docx', 'md'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@upload_bp.route('/upload', methods=['POST'])
def upload_file():
    """
    Handles file upload, extracts text, and queries Gemini for summarization.
    """
    if 'file' not in request.files:
        return jsonify({"error": "No file part in the request"}), 400
        
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({"error": "No file selected for uploading"}), 400
        
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        file_path = os.path.join(UPLOAD_FOLDER, filename)
        file.save(file_path)
        
        print(f"[DEBUG] File received: {file.filename}")
        print(f"[DEBUG] Saved location: {file_path}")
        
        # 1. Extract text
        text = extract_text(file_path, filename)
        
        if not text or text == "Unable to extract readable text from PDF.":
            print(f"[ERROR] Extraction failure for {filename}")
            return jsonify({
                "error": "Unable to extract readable text from PDF."
            }), 400
            
        print(f"[DEBUG] Extracted text length: {len(text)}")
            
        # 2. Summarize document via Gemini
        ai_result = summarize_document(text)
        
        if "error" in ai_result:
            print(f"[ERROR] Gemini failure: {ai_result['error']}")
            return jsonify({"error": ai_result["error"]}), 500
            
        print("[DEBUG] Gemini summarization successful.")
            
        # 3. Return results
        data = ai_result["data"]
        
        return jsonify({
            "success": True,
            "filename": filename,
            "summary": data.get("summary", ""),
            "concepts": data.get("concepts", []),
            "insights": data.get("insights", [])
        }), 200
        
    else:
        return jsonify({"error": "Allowed file types are txt, pdf, docx, md"}), 400
