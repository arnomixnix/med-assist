# MedAssist AI - Healthcare Document Intelligence Assistant

## Overview

Hello

The MedAssist AI is a full-stack healthcare document assistant that helps users upload healthcare PDF documents and ask questions based on the uploaded content.

I built this project to practice how AI-style document search systems work in real applications. The system extracts text from healthcare PDFs, breaks the content into smaller chunks, indexes the text, and retrieves the most relevant section when a user asks a question.

This project does not rely on external medical knowledge. The response is generated from the uploaded document content, which makes the answer traceable and easier to verify.

## Why I Built This

A lot of healthcare and insurance workflows involve reading long policy documents, patient education materials, or clinical reference PDFs. Manually searching through those documents can be slow.

This project is a simplified version of how an internal healthcare assistant could help teams quickly locate relevant information from documents.

## Features

- Upload healthcare PDF documents
- Extract text from PDF files
- Split documents into searchable chunks
- Index uploaded documents for retrieval
- Ask questions based on uploaded content
- Retrieve relevant source context
- Show confidence score for the matched result
- Display source document and page number
- Maintain recent question history
- Clear uploaded documents and reset the session
- FastAPI Swagger documentation for backend APIs

## Tech Stack

### Frontend
- React
- Axios
- JavaScript
- CSS-in-JS styling

### Backend
- FastAPI
- Python
- PyPDF
- Scikit-learn
- TF-IDF Vector Search

### Tools
- VS Code
- Git
- GitHub
- Swagger UI

## How It Works

1. User uploads a healthcare PDF.
2. Backend extracts text from each page.
3. Extracted text is split into smaller chunks.
4. Chunks are indexed using TF-IDF vector search.
5. User asks a healthcare-related question.
6. Backend compares the question with indexed document chunks.
7. The most relevant chunk is returned with source document, page number, and confidence score.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check backend status |
| POST | `/upload-pdf` | Upload and index a PDF document |
| POST | `/ask` | Ask a question based on uploaded documents |
| GET | `/documents` | View uploaded document list |
| DELETE | `/documents` | Clear uploaded documents and reset index |

## Screenshots

Screenshots are available in the `screenshots` folder.

Included screenshots:
- Dashboard overview
- Document upload
- RAG question answering
- Question history
- Swagger API documentation
- Source context
- Project structure

## What I Learned

While building this project, I worked through PDF processing, backend API design, frontend-backend communication, document chunking, vector-based search, and source-based response generation.

This helped me better understand how retrieval-based AI applications are structured before adding a full LLM layer.

## Future Improvements

- Add user authentication
- Support multiple file types such as DOCX and TXT
- Add LLM-generated summaries
- Add persistent database storage
- Deploy frontend and backend online
- Add role-based access for healthcare teams

## Author

Ardonia Noe Santos Villanueva
