from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from services.data_processing import process_file
from services.ai_service import analyze_data, apply_corrections
import pandas as pd
import io
import uvicorn

app = FastAPI(title="AI Data Cleaning Tool")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "AI Data Cleaning API is running"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        # Read file content
        content = await file.read()
        filename = file.filename
        
        # Process file into a structured format (JSON/Dict)
        data_preview, full_data_json = process_file(filename, content)
        
        return {
            "filename": filename,
            "preview": data_preview,
            "full_data": full_data_json,
            "message": "File uploaded successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/analyze")
async def analyze(data: dict):
    try:
        # Analyze data for issues
        result = analyze_data(data)
        return result # Returns {suggestions: [], quality_score: int}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from services.text_analysis import analyze_text
from services.file_utils import extract_text_from_file

@app.post("/clean")
async def clean(data: dict, corrections: list):
    try:
        # Apply corrections
        cleaned_data = apply_corrections(data, corrections)
        return {"cleaned_data": cleaned_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class TextRequest(BaseModel):
    text: str

@app.post("/analyze-text")
async def analyze_text_endpoint(request: TextRequest):
    try:
        result = analyze_text(request.text)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/upload-text")
async def upload_text_file(file: UploadFile = File(...)):
    try:
        # Extract text from file
        text = await extract_text_from_file(file)
        
        # Analyze the extracted text
        result = analyze_text(text)
        
        return {
            "filename": file.filename,
            "extracted_text": text,
            **result
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

from fastapi.responses import StreamingResponse

@app.post("/export")
async def export_data(data: dict):
    try:
        # Convert data to DataFrame
        df = pd.DataFrame(data.get("data", []))
        
        # Create CSV in memory
        output = io.StringIO()
        df.to_csv(output, index=False)
        output.seek(0)
        
        # Return as downloadable file
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename=cleaned_data.csv"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
