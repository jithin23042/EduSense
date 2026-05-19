import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://edusense-backend-138889108019.asia-south1.run.app";

// const API = "http://127.0.0.1:8080";
function Results() {
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);

  const studentId = localStorage.getItem("student_id");
  const studentName = localStorage.getItem("student_name");

  useEffect(() => {
    if (!studentId) {
      navigate("/register");
      return;
    }

    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resResults, resPrediction] = await Promise.all([
        axios.get(`${API}/api/results/${studentId}`),
        axios.get(`${API}/api/predict/${studentId}`),
      ]);

      setResults(resResults.data.results);
      setPrediction(resPrediction.data);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  const categoryColor = {
  "At Risk": "#ef4444",
  "Average": "#f59e0b",
  "Advanced": "#10b981",
};

  return (
    <div>
      <div className="navbar">
        <h1>EduSense</h1>
        <span>Welcome, {studentName}</span>
      </div>

      <div className="container" style={{ paddingTop: "2rem" }}>
        {loading && <p>Loading results...</p>}

        {prediction && (
          <div className="card" style={{ textAlign: "center" }}>
            <h2>Your AI Classification</h2>

            <p
              style={{
                fontSize: "2rem",
                fontWeight: "bold",
                color: categoryColor[prediction.category],
                margin: "1rem 0",
              }}
            >
              {prediction.category}
            </p>

            <p style={{ color: "#6b7280" }}>
              Overall average score:
              <strong> {prediction.avg_score}%</strong>
            </p>
          </div>
        )}

        <h2>Performance by Subject</h2>

        {results.length === 0 && !loading && (
          <div className="card">
            <p style={{ color: "#6b7280" }}>
              No quiz attempts yet. Take a quiz first!
            </p>
          </div>
        )}

        {results.map((r) => (
          <div className="card" key={r.subject}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3>
                {r.subject.charAt(0).toUpperCase() + r.subject.slice(1)}
              </h3>

              <span
                style={{
                  background:
                    r.avg_score >= 75
                      ? "#d1fae5"
                      : r.avg_score >= 40
                      ? "#fef3c7"
                      : "#fee2e2",

                  color:
                    r.avg_score >= 75
                      ? "#065f46"
                      : r.avg_score >= 40
                      ? "#92400e"
                      : "#991b1b",

                  padding: "0.25rem 0.75rem",
                  borderRadius: "999px",
                  fontWeight: "bold",
                }}
              >
                {r.avg_score}%
              </span>
            </div>

            <div
              style={{
                marginTop: "0.75rem",
                background: "#f3f4f6",
                borderRadius: "8px",
                height: "12px",
              }}
            >
              <div
                style={{
                  width: `${r.avg_score}%`,
                  background:
                    r.avg_score >= 75
                      ? "#10b981"
                      : r.avg_score >= 40
                      ? "#f59e0b"
                      : "#ef4444",

                  height: "100%",
                  borderRadius: "8px",
                  transition: "width 0.5s ease",
                }}
              />
            </div>

            <p
              style={{
                color: "#6b7280",
                marginTop: "0.5rem",
                fontSize: "0.9rem",
              }}
            >
              {r.correct_answers} correct out of{" "}
              {r.total_questions} questions
            </p>
          </div>
        ))}

        <div
          style={{
            display: "flex",
            gap: "1rem",
            marginTop: "1rem",
          }}
        >
          <button
            className="btn btn-primary"
            onClick={() => navigate("/quiz")}
          >
            Take Another Quiz
          </button>

          <button
            className="btn btn-success"
            onClick={() => navigate("/dashboard")}
          >
            View Dashboard
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => {
              localStorage.clear();
              navigate("/");
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Results;