import pytesseract
from pdf2image import convert_from_path

def extract_text_ocr(file_path: str) -> str:
    """
    Converts PDF to images and extracts text using Tesseract OCR.
    """
    print(f"[DEBUG] Starting OCR extraction for: {file_path}")
    extracted_text = ""
    try:
        # Convert PDF pages to images
        images = convert_from_path(file_path)
        print(f"[DEBUG] OCR converted PDF to {len(images)} images.")
        
        # Process each image with Tesseract
        for i, img in enumerate(images):
            text = pytesseract.image_to_string(img)
            extracted_text += text + "\n"
            
        print(f"[DEBUG] OCR extraction complete. Length: {len(extracted_text)}")
        return extracted_text.strip()
    except Exception as e:
        print(f"[ERROR] OCR processing failed: {e}")
        return ""
