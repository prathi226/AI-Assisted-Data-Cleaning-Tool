import pandas as pd
import io
import pypdf
import docx

def process_file(filename: str, content: bytes):
    """
    Process uploaded file and return a preview and full JSON data.
    """
    file_ext = filename.split('.')[-1].lower()
    
    if file_ext == 'csv':
        df = pd.read_csv(io.BytesIO(content))
    elif file_ext == 'pdf':
        text = extract_text_from_pdf(content)
        # For simplicity in this demo, we'll treat PDF text as a single column dataframe or raw text
        # A real data cleaning tool might try to parse tables from PDF
        df = pd.DataFrame({'content': [text]})
    elif file_ext in ['doc', 'docx']:
        text = extract_text_from_docx(content)
        df = pd.DataFrame({'content': [text]})
    elif file_ext == 'txt':
        text = content.decode('utf-8')
        df = pd.DataFrame({'content': [text]})
    else:
        raise ValueError(f"Unsupported file type: {file_ext}")
    
    # Replace NaN with None for JSON compatibility
    df = df.where(pd.notnull(df), None)
    
    preview = df.head(5).to_dict(orient='records')
    full_data = df.to_dict(orient='records')
    
    return preview, full_data

def extract_text_from_pdf(content: bytes) -> str:
    pdf_reader = pypdf.PdfReader(io.BytesIO(content))
    text = ""
    for page in pdf_reader.pages:
        text += page.extract_text() + "\n"
    return text

def extract_text_from_docx(content: bytes) -> str:
    doc = docx.Document(io.BytesIO(content))
    text = ""
    for para in doc.paragraphs:
        text += para.text + "\n"
    return text
