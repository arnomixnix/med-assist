from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

documents = {}
chunks = []

vectorizer = None
tfidf_matrix = None


def split_text(text, chunk_size=900, overlap=150):
    result = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        result.append(text[start:end])
        start += chunk_size - overlap

    return result


def rebuild_index():
    global vectorizer, tfidf_matrix

    if not chunks:
        vectorizer = None
        tfidf_matrix = None
        return

    texts = [item["text"] for item in chunks]

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        max_features=5000
    )

    tfidf_matrix = vectorizer.fit_transform(texts)


def load_pdf(pdf_path, filename):
    reader = PdfReader(pdf_path)
    created_chunks = 0

    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text()

        if not text:
            continue

        page_chunks = split_text(text)

        for chunk in page_chunks:
            chunks.append({
                "filename": filename,
                "page": page_number,
                "text": chunk
            })
            created_chunks += 1

    documents[filename] = {
        "filename": filename,
        "chunks": created_chunks
    }

    rebuild_index()

    return created_chunks


def search_document(question):
    if not chunks or vectorizer is None or tfidf_matrix is None:
        return {
            "answer": "No healthcare document has been uploaded yet. Please upload a PDF before asking questions.",
            "source": "No source available",
            "page": "N/A",
            "confidence_score": 0,
            "matched_context": ""
        }

    query_vector = vectorizer.transform([question])
    similarities = cosine_similarity(query_vector, tfidf_matrix).flatten()

    best_index = similarities.argmax()
    best_score = float(similarities[best_index])
    best_chunk = chunks[best_index]

    confidence = round(best_score * 100, 2)

    if confidence < 3:
        return {
            "answer": "I could not find a strong match in the uploaded healthcare documents. Try asking with more specific medical terms from the document.",
            "source": "Uploaded documents",
            "page": "N/A",
            "confidence_score": confidence,
            "matched_context": ""
        }

    answer = create_answer(question, best_chunk["text"])

    return {
        "answer": answer,
        "source": best_chunk["filename"],
        "page": best_chunk["page"],
        "confidence_score": confidence,
        "matched_context": best_chunk["text"]
    }


def create_answer(question, context):
    cleaned_context = " ".join(context.split())

    if len(cleaned_context) > 900:
        cleaned_context = cleaned_context[:900] + "..."

    return (
        "Based on the uploaded healthcare document, the most relevant information found is:\n\n"
        f"{cleaned_context}\n\n"
        "This response is generated from the retrieved document context, not from external medical knowledge."
    )


def get_documents():
    return list(documents.values())


def clear_documents():
    global documents, chunks, vectorizer, tfidf_matrix

    documents = {}
    chunks = []
    vectorizer = None
    tfidf_matrix = None

    return True