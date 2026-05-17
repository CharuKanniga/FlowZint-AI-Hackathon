import PyPDF2
from utils.ocr_reader import extract_text_ocr

def extract_text(file_path: str, filename: str) -> str:
    """
    Extracts text from PDF or TXT files, with OCR fallback for scanned PDFs.
    """
    print(f"[DEBUG] Extracting text from: {filename}")
    ext = filename.split('.')[-1].lower()
    
    if ext == 'txt' or ext == 'md':
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        except UnicodeDecodeError:
            with open(file_path, 'r', encoding='latin-1') as f:
                return f.read()
            
    elif ext == 'pdf':
        text = ""
        try:
            with open(file_path, 'rb') as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
        except Exception as e:
            print(f"[ERROR] PyPDF2 failed: {e}")
            
        # Check if text is empty or too short (scanned PDF)
        if len(text.strip()) < 50:
            print(f"[DEBUG] PyPDF2 extracted insufficient text ({len(text.strip())} chars). Switching to OCR fallback...")
            ocr_text = extract_text_ocr(file_path)
            if ocr_text.strip():
                print(f"[DEBUG] OCR extraction successful. Extracted {len(ocr_text)} characters.")
                return ocr_text
            else:
                print(f"[ERROR] OCR fallback also failed to extract readable text.")
                return "Unable to extract readable text from PDF."
            
        print(f"[DEBUG] PyPDF2 successfully extracted {len(text)} characters.")
        return text
        
    else:
        # Fallback for unsupported formats
        return ""
