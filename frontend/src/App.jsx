import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("No healthcare document uploaded yet.");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [source, setSource] = useState("");
  const [page, setPage] = useState("");
  const [confidence, setConfidence] = useState(null);
  const [matchedContext, setMatchedContext] = useState("");
  const [history, setHistory] = useState([]);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    const response = await axios.get("http://127.0.0.1:8000/documents");
    setDocuments(response.data.documents);
  };

  const uploadPdf = async (e) => {
    e.preventDefault();

    if (!file) {
      alert("Please select a healthcare PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await axios.post("http://127.0.0.1:8000/upload-pdf", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    setUploadStatus(
      `${response.data.filename} indexed successfully. ${response.data.chunks_created} searchable chunks created.`
    );

    setFile(null);
    loadDocuments();
  };

  const askQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      alert("Please enter a healthcare question.");
      return;
    }

    const response = await axios.post("http://127.0.0.1:8000/ask", {
      question
    });

    setAnswer(response.data.answer);
    setSource(response.data.source);
    setPage(response.data.page);
    setConfidence(response.data.confidence_score);
    setMatchedContext(response.data.matched_context);

    setHistory([
      {
        question,
        answer: response.data.answer,
        source: response.data.source,
        page: response.data.page,
        confidence: response.data.confidence_score
      },
      ...history
    ]);
  };

  const clearDocuments = async () => {
    await axios.delete("http://127.0.0.1:8000/documents");
    setDocuments([]);
    setAnswer("");
    setSource("");
    setPage("");
    setConfidence(null);
    setMatchedContext("");
    setHistory([]);
    setUploadStatus("No healthcare document uploaded yet.");
  };

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <div>
          <h1 style={{ margin: 0 }}>MedAssist AI</h1>
          <p style={{ margin: "6px 0 0", color: "#64748b" }}>
            Healthcare Document Intelligence Assistant
          </p>
        </div>
        <div style={badgeStyle}>TF-IDF Vector Search + Source Citations</div>
      </div>

      <div style={statsRow}>
        <div style={statCard}>
          <h3>{documents.length}</h3>
          <p>Documents Indexed</p>
        </div>
        <div style={statCard}>
          <h3>{history.length}</h3>
          <p>Questions Asked</p>
        </div>
        <div style={statCard}>
          <h3>{confidence !== null ? `${confidence}%` : "0%"}</h3>
          <p>Latest Confidence</p>
        </div>
      </div>

      <div style={gridStyle}>
        <div style={panelStyle}>
          <h2>Upload Healthcare PDF</h2>
          <p style={mutedText}>
            Upload clinical guides, healthcare policies, patient education PDFs, or public health fact sheets.
          </p>

          <form onSubmit={uploadPdf} style={formStyle}>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files[0])}
              style={inputStyle}
            />

            <button style={primaryButton} type="submit">
              Process & Index Document
            </button>
          </form>

          <div style={statusBox}>
            <h3>Processing Status</h3>
            <p>{uploadStatus}</p>
          </div>

          <div style={documentBox}>
            <div style={spaceBetween}>
              <h3>Document Library</h3>
              <button style={dangerButton} onClick={clearDocuments}>
                Clear All
              </button>
            </div>

            {documents.length === 0 ? (
              <p style={mutedText}>No documents currently indexed.</p>
            ) : (
              documents.map((doc, index) => (
                <div key={index} style={docItem}>
                  <strong>{doc.filename}</strong>
                  <span>{doc.chunks} chunks indexed</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div style={panelStyle}>
          <h2>Ask a Healthcare Question</h2>
          <p style={mutedText}>
            Ask a question from the uploaded healthcare document. The assistant retrieves the most relevant context with source citation.
          </p>

          <form onSubmit={askQuestion} style={formStyle}>
            <textarea
              placeholder="Example: What complications can diabetes cause?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              style={textareaStyle}
            />

            <button style={primaryButton} type="submit">
              Ask MedAssist
            </button>
          </form>

          <div style={answerBox}>
            <div style={spaceBetween}>
              <h3>AI Response</h3>
              <span style={confidenceBadge}>
                Confidence: {confidence !== null ? `${confidence}%` : "N/A"}
              </span>
            </div>
            <p style={{ whiteSpace: "pre-line" }}>
              {answer || "Upload a document and ask a question to generate a response."}
            </p>
          </div>

          <div style={citationBox}>
            <h3>Source Citation</h3>
            <p><strong>Document:</strong> {source || "N/A"}</p>
            <p><strong>Page:</strong> {page || "N/A"}</p>
          </div>
        </div>
      </div>

      <div style={contextPanel}>
        <h2>Matched Source Context</h2>
        <p style={{ whiteSpace: "pre-line" }}>
          {matchedContext || "The most relevant retrieved source context will appear here."}
        </p>
      </div>

      <div style={historyPanel}>
        <div style={spaceBetween}>
          <h2>Recent Questions</h2>
          <button style={secondaryButton} onClick={() => setHistory([])}>
            Clear Chat
          </button>
        </div>

        {history.length === 0 ? (
          <p style={mutedText}>No questions asked yet.</p>
        ) : (
          history.map((item, index) => (
            <div key={index} style={historyItem}>
              <strong>Q: {item.question}</strong>
              <p><strong>Source:</strong> {item.source} | <strong>Page:</strong> {item.page}</p>
              <p><strong>Confidence:</strong> {item.confidence}%</p>
              <p>{item.answer.substring(0, 300)}...</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  background: "linear-gradient(135deg, #e0f7fa, #f8fafc)",
  fontFamily: "Arial, sans-serif",
  padding: "30px",
  color: "#1f2937"
};

const headerStyle = {
  maxWidth: "1200px",
  margin: "0 auto 25px auto",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: "white",
  padding: "24px",
  borderRadius: "18px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.08)"
};

const badgeStyle = {
  background: "#0f766e",
  color: "white",
  padding: "10px 16px",
  borderRadius: "999px",
  fontWeight: "bold"
};

const statsRow = {
  maxWidth: "1200px",
  margin: "0 auto 25px auto",
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "20px"
};

const statCard = {
  background: "white",
  padding: "20px",
  borderRadius: "16px",
  textAlign: "center",
  boxShadow: "0 6px 18px rgba(0,0,0,0.06)"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "25px",
  maxWidth: "1200px",
  margin: "auto"
};

const panelStyle = {
  background: "white",
  padding: "25px",
  borderRadius: "18px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.08)"
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  marginBottom: "20px"
};

const inputStyle = {
  padding: "12px",
  border: "1px solid #cbd5e1",
  borderRadius: "10px"
};

const textareaStyle = {
  padding: "12px",
  height: "130px",
  border: "1px solid #cbd5e1",
  borderRadius: "10px",
  resize: "vertical"
};

const primaryButton = {
  padding: "12px",
  border: "none",
  borderRadius: "10px",
  background: "#0f766e",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer"
};

const secondaryButton = {
  padding: "9px 12px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  background: "white",
  cursor: "pointer"
};

const dangerButton = {
  padding: "8px 12px",
  borderRadius: "8px",
  border: "none",
  background: "#dc2626",
  color: "white",
  cursor: "pointer"
};

const mutedText = {
  color: "#64748b",
  lineHeight: "1.5"
};

const statusBox = {
  background: "#ecfeff",
  border: "1px solid #99f6e4",
  padding: "15px",
  borderRadius: "12px",
  marginBottom: "20px"
};

const documentBox = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  padding: "15px",
  borderRadius: "12px"
};

const docItem = {
  display: "flex",
  justifyContent: "space-between",
  padding: "10px 0",
  borderBottom: "1px solid #e5e7eb"
};

const answerBox = {
  background: "#f0fdfa",
  border: "1px solid #99f6e4",
  padding: "15px",
  borderRadius: "12px",
  minHeight: "160px",
  marginBottom: "15px",
  lineHeight: "1.6"
};

const citationBox = {
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  padding: "15px",
  borderRadius: "12px"
};

const contextPanel = {
  background: "white",
  padding: "25px",
  borderRadius: "18px",
  maxWidth: "1200px",
  margin: "25px auto",
  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
  lineHeight: "1.6"
};

const historyPanel = {
  background: "white",
  padding: "25px",
  borderRadius: "18px",
  maxWidth: "1200px",
  margin: "25px auto",
  boxShadow: "0 8px 24px rgba(0,0,0,0.08)"
};

const historyItem = {
  borderBottom: "1px solid #e5e7eb",
  padding: "14px 0",
  lineHeight: "1.5"
};

const confidenceBadge = {
  background: "#ccfbf1",
  color: "#115e59",
  padding: "6px 10px",
  borderRadius: "999px",
  fontWeight: "bold",
  fontSize: "14px"
};

const spaceBetween = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "10px"
};

export default App;