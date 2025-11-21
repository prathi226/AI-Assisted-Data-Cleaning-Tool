from fastapi import UploadFile
import io
from pypdf import PdfReader
from docx import Document

async def extract_text_from_file(file: UploadFile) -> str:
    """
    Extract text from uploaded file (PDF, DOCX, TXT).
    """
    content = await file.read()
    filename = file.filename.lower()
    
    try:
        if filename.endswith('.pdf'):
            # Extract from PDF
            pdf_file = io.BytesIO(content)
            reader = PdfReader(pdf_file)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text.strip()
            
        elif filename.endswith('.docx'):
            # Extract from DOCX
            docx_file = io.BytesIO(content)
            doc = Document(docx_file)
            text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
            return text.strip()
            
        elif filename.endswith('.txt'):
            # Extract from TXT
            return content.decode('utf-8').strip()
            
        else:
            raise ValueError(f"Unsupported file format: {filename}")
            
    except Exception as e:
        raise Exception(f"Error extracting text from file: {str(e)}")
