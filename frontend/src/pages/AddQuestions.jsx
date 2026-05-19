import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://edusense-backend-138889108019.asia-south1.run.app";

function AddQuestion() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    subject: "",
    question: "",
    option1: "",
    option2: "",
    option3: "",
    option4: "",
    correct_answer: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const response = await axios.post(
        `${API}/api/add-question`,
        formData
      );

      alert(response.data.message);

      setFormData({
        subject: "",
        question: "",
        option1: "",
        option2: "",
        option3: "",
        option4: "",
        correct_answer: "",
      });

    } catch (error) {

      console.error(error);

      alert("Failed to add question");
    }
  };

  return (
    <main className="add-question-page">
      <div className="add-question-shell">
        <div className="page-intro-card">
          <div>
            <p className="eyebrow">Teacher Workspace</p>
            <h1>Add a new quiz question</h1>
            <p className="page-copy">
              Build questions with four answer choices, correct answer metadata, and polished form controls.
            </p>
          </div>
          <button className="btn btn-secondary back-button" onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
        </div>

        <section className="form-card add-question-card">
          <div className="form-header">
            <p className="section-badge">AI-powered quiz creation</p>
            <h2>Add Question</h2>
            <p>Use the form below to create a premium quiz entry. The backend submission logic is preserved exactly as before.</p>
          </div>

          <form onSubmit={handleSubmit} className="question-form">
            <div className="field-grid">
              <div className="input-group">
                <input
                  type="text"
                  name="subject"
                  placeholder="Subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
                <label>Subject</label>
              </div>

              <div className="input-group full-width">
                <textarea
                  name="question"
                  placeholder="Question"
                  value={formData.question}
                  onChange={handleChange}
                  required
                />
                <label>Question</label>
              </div>

              <div className="input-group">
                <input
                  type="text"
                  name="option1"
                  placeholder="Option 1"
                  value={formData.option1}
                  onChange={handleChange}
                  required
                />
                <label>Option 1</label>
              </div>

              <div className="input-group">
                <input
                  type="text"
                  name="option2"
                  placeholder="Option 2"
                  value={formData.option2}
                  onChange={handleChange}
                  required
                />
                <label>Option 2</label>
              </div>

              <div className="input-group">
                <input
                  type="text"
                  name="option3"
                  placeholder="Option 3"
                  value={formData.option3}
                  onChange={handleChange}
                  required
                />
                <label>Option 3</label>
              </div>

              <div className="input-group">
                <input
                  type="text"
                  name="option4"
                  placeholder="Option 4"
                  value={formData.option4}
                  onChange={handleChange}
                  required
                />
                <label>Option 4</label>
              </div>

              <div className="input-group full-width">
                <input
                  type="text"
                  name="correct_answer"
                  placeholder="Correct Answer"
                  value={formData.correct_answer}
                  onChange={handleChange}
                  required
                />
                <label>Correct Answer</label>
              </div>
            </div>

            <button className="btn btn-primary submit-btn" type="submit">
              Add Question
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default AddQuestion;