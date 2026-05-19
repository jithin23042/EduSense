import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://edusense-backend-138889108019.asia-south1.run.app";
// const API = "http://127.0.0.1:8080";
function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", class_id: "A" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.name || !form.email) {
      setError("Please fill in all fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const teacherRegex = /^[^\s@]+@teacher\.edusense$/;
    const isTeacher = teacherRegex.test(form.email.trim().toLowerCase());
    const isValidStudentEmail = emailRegex.test(form.email.trim().toLowerCase());

    if (!isTeacher && !isValidStudentEmail) {
      setError("Please enter a valid email address");
      return;
    }

    if (isTeacher) {
      localStorage.setItem("student_name", form.name);
      localStorage.setItem("role", "teacher");
      navigate("/dashboard");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/register`, form);
      localStorage.setItem("student_id", res.data.student_id);
      localStorage.setItem("student_name", form.name);
      localStorage.setItem("role", "student");
      navigate("/quiz");
    } catch (err) {
      setError("Registration failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="page-shell register-page">
      <div className="register-center-container">
        <div className="register-content">
          <div className="logo-section">
            <img src="/logo.png" alt="EduSense Logo" className="center-logo" />
          </div>

          <div className="form-card register-card">
            <div className="form-header">
              <span className="eyebrow">Student Registration</span>
              <h2>Start your learning journey with EduSense</h2>
              <p>
                Teachers: use your <strong>@teacher.edusense</strong> email to login.
              </p>
            </div>
            {error && <p className="error">{error}</p>}

            <div className="input-group">
              <input
                id="full-name"
                placeholder=" "
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <label htmlFor="full-name">Full Name</label>
            </div>

            <div className="input-group">
              <input
                id="email-address"
                placeholder=" "
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <label htmlFor="email-address">Email Address</label>
            </div>

            {!form.email.endsWith("@teacher.edusense") && (
              <div className="input-group select-group">
                <label htmlFor="class-select">Class</label>
                <select
                  id="class-select"
                  value={form.class_id}
                  onChange={(e) => setForm({ ...form, class_id: e.target.value })}
                >
                  <option value="A">Class A</option>
                  <option value="B">Class B</option>
                  <option value="C">Class C</option>
                </select>
              </div>
            )}

            <button
              className="btn btn-primary form-btn"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? "Logging in..."
                : form.email.endsWith("@teacher.edusense")
                ? "Login as Teacher"
                : "Register & Start Quiz"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
