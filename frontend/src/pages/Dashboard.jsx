import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const TEACHER_DASHBOARD_URL =
  "https://datastudio.google.com/embed/reporting/9fdf98fd-3ac4-4b77-8acf-5e177bdf0dd8/page/40jxF";

const STUDENT_DASHBOARD_URL =
  "https://datastudio.google.com/embed/reporting/fb49e70c-0fa6-4c46-ade1-0b4add042c1e/page/djqxF";
function Dashboard() {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  const studentName = localStorage.getItem("student_name");

  useEffect(() => {
    if (!role) {
      navigate("/");
    }
  }, []);

  const dashboardUrl =
    role === "teacher"
      ? TEACHER_DASHBOARD_URL
      : STUDENT_DASHBOARD_URL;

  console.log("ROLE:", role);
  console.log("URL:", dashboardUrl);

  const dashboardTitle =
    role === "teacher"
      ? "Teacher Dashboard"
      : "Student Dashboard";

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="page-shell dashboard-page">
      <div className="navbar dashboard-navbar">
        <div className="brand">
          <span className="brand-mark">E</span>
          <div>
            <h1>EduSense</h1>
            <p className="navbar-subtitle">AI-powered analytics for students and teachers</p>
          </div>
        </div>

        <div className="dashboard-user-actions">
          <div className="welcome-pill">
            Welcome, {studentName} ({role === "teacher" ? "Teacher" : "Student"})
          </div>
          <button className="btn btn-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-header-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-title">
            <div>
              <p className="eyebrow">Analytics Hub</p>
              <h2>{dashboardTitle}</h2>
            </div>
            <span className="dashboard-chip">
              {role === "teacher" ? "Teacher View" : "Student View"}
            </span>
          </div>
          <p className="dashboard-panel-copy">
            Explore your real-time performance metrics and interactive insights in a premium EduSense experience.
          </p>
        </section>

        <aside className="dashboard-actions-panel">
          {role === "student" ? (
            <>
              <button className="btn btn-primary" onClick={() => navigate("/quiz")}>Take Quiz</button>
              <button className="btn btn-success" onClick={() => navigate("/results")}>View Results</button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => navigate("/add-question")}>Add Question</button>
          )}
        </aside>
      </div>




      



      <div className="dashboard-embed-card">
        <div className="dashboard-embed-header">
          <div>
            <h3>Live dashboard report</h3>
            <p>Embedded interactive analytics from your EduSense workspace.</p>
          </div>
        </div>
        <iframe
          src={dashboardUrl}
          width="100%"
          height="900px"
          style={{ border: "none" }}
          allowFullScreen
        />
      </div>
    </div>
  );
}

export default Dashboard;