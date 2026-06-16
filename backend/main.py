from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os

from rag_engine import load_pdf, search_document, get_documents, clear_documents
from schemas import QuestionRequest

app = FastAPI(
    title="MedAssist AI",
    description="Healthcare Document Intelligence Assistant API",
    version="1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploaded_docs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.get("/")
def home():
    return {
        "message": "MedAssist AI backend is running successfully"
    }

@app.post("/upload-pdf")
def upload_pdf(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    chunk_count = load_pdf(file_path, file.filename)

    return {
        "message": "PDF uploaded and processed successfully",
        "filename": file.filename,
        "chunks_created": chunk_count,
        "documents_uploaded": len(get_documents())
    }

@app.post("/ask")
def ask_question(request: QuestionRequest):
    result = search_document(request.question)

    return {
        "question": request.question,
        "answer": result["answer"],
        "source": result["source"],
        "confidence_score": result["confidence_score"]
    }

@app.get("/documents")
def documents():
    return {
        "documents": get_documents(),
        "total_documents": len(get_documents())
    }

@app.delete("/documents")
def delete_documents():
    clear_documents()

    if os.path.exists(UPLOAD_DIR):
        for filename in os.listdir(UPLOAD_DIR):
            file_path = os.path.join(UPLOAD_DIR, filename)
            if os.path.isfile(file_path):
                os.remove(file_path)

    return {
        "message": "All uploaded documents and document chunks cleared successfully"
    }