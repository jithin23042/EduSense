import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://edusense-backend-138889108019.asia-south1.run.app";
// const API = "http://127.0.0.1:8080";
const SUBJECTS = ["math", "science", "english"];

function Quiz() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState("math");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const studentId = localStorage.getItem("student_id");
  const studentName = localStorage.getItem("student_name");

  useEffect(() => {
    if (!studentId) { navigate("/register"); return; }
    fetchQuestions();
  }, [subject]);

  const fetchQuestions = async () => {
    setLoading(true);
    setAnswers({});
    setResult(null);
    try {
      const res = await axios.get(`${API}/api/questions?subject=${subject}`);
      setQuestions(res.data.questions);
    } catch {
      setError("Failed to load questions.");
    }
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/api/submit`, {
        student_id: studentId,
        subject,
        answers,
      });
      setResult(res.data);
    } catch {
      setError("Submission failed. Please try again.");
    }
    setSubmitting(false);
  };

  return (
    <div>
      <div className="navbar">
        <img src="/logo.png" alt="EduSense Logo" style={{ height: "40px", width: "auto" }} />
        <span>Welcome, {studentName}</span>
      </div>
      <div className="container" style={{ paddingTop: "2rem" }}>
        <div className="card">
          <h2>Select Subject</h2>
          <div style={{ display: "flex", gap: "1rem" }}>
            {SUBJECTS.map((s) => (
              <button
                key={s}
                className={`btn ${subject === s ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setSubject(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading && <p>Loading questions...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !result && questions.map((q, i) => (
          <div className="card" key={q.question_id}>
            <h3>Q{i + 1}. {q.question}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "1rem" }}>
              {q.options.map((opt) => (
                <label
                  key={opt}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    width: "100%",
                    padding: "0.75rem 1rem",
                    border: `2px solid ${answers[q.question_id] === opt ? "#4f46e5" : "#e5e7eb"}`,
                    borderRadius: "8px",
                    cursor: "pointer",
                    background: answers[q.question_id] === opt ? "#eef2ff" : "#ffffff",
                    color: "#111827",
                  }}
                >
                  <span>{opt}</span>
                  <input
                    type="radio"
                    name={q.question_id}
                    value={opt}
                    checked={answers[q.question_id] === opt}
                    onChange={() => setAnswers({ ...answers, [q.question_id]: opt })}
                    style={{ display: "none" }}
                  />
                </label>
              ))}
            </div>
          </div>
        ))}

        {!result && questions.length > 0 && (
          <button
            className="btn btn-success"
            onClick={handleSubmit}
            disabled={submitting}
            style={{ width: "100%" }}
          >
            {submitting ? "Submitting..." : "Submit Quiz"}
          </button>
        )}

        {result && (
          <div className="card" style={{ textAlign: "center" }}>
            <h2>Quiz Completed!</h2>
            <p style={{ fontSize: "3rem", fontWeight: "bold", color: "#4f46e5" }}>
              {result.percentage}%
            </p>
            <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
              You got {result.score} out of {result.total} correct
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
              <button className="btn btn-primary" onClick={() => { setResult(null); fetchQuestions(); }}>
                Try Again
              </button>
              <button className="btn btn-success" onClick={() => navigate("/results")}>
                View Results
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Quiz;