import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="page-shell home-page">
      <div className="navbar">
        <div className="brand">
          <span className="brand-mark">E</span>
          <div>
            <h1>EduSense</h1>
            <p>AI-Powered Student Analytics</p>
          </div>
        </div>
      </div>

      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">AI-Powered Learning</span>
          <h1>Smarter student analytics for every classroom.</h1>
          <p className="hero-description">
            EduSense brings quiz tracking, performance insights, and AI-driven recommendations together in a polished student experience.
          </p>
          <button className="btn btn-primary hero-btn" onClick={() => navigate("/register")}>Get Started</button>
        </div>

        <div className="hero-panel">
          <div className="hero-card hero-card-highlight">
            <span className="pill">Welcome</span>
            <h2>EduSense</h2>
            <p>An AI-powered platform to track and improve student performance.</p>
            <div className="hero-stat">
              <strong>3 core features</strong>
              <span>Designed for modern learning</span>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="section-header">
          <p className="eyebrow">Platform Highlights</p>
          <h2>Built for students, teachers and fast action.</h2>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Take Quizzes</h3>
            <p>Attempt quizzes in Math, Science and English with a clean, modern interface.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Track Progress</h3>
            <p>Visualize student performance over time and monitor growth across subjects.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>AI Insights</h3>
            <p>Get intelligent classification for student readiness: At Risk, Average, or Advanced.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
