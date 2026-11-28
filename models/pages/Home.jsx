
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();

    // Open the existing jobs page without breaking its route.
    navigate("/jobs", {
      state: {
        keyword: keyword.trim(),
        location: location.trim(),
      },
    });
  };

  const categories = [
    { icon: "💻", title: "Technology", count: "Development & IT" },
    { icon: "📊", title: "Data & Analytics", count: "Data-driven roles" },
    { icon: "🎨", title: "Design", count: "Creative careers" },
    { icon: "📢", title: "Marketing", count: "Growth & branding" },
    { icon: "🗂️", title: "Administration", count: "Business support" },
    { icon: "🏠", title: "Remote Jobs", count: "Work from anywhere" },
  ];

  const featuredJobs = [
    {
      icon: "⚛️",
      title: "Frontend Developer",
      company: "HireHub Featured",
      location: "Remote",
      type: "Full Time",
      skills: "React.js · JavaScript · CSS",
    },
    {
      icon: "🌐",
      title: "Web Developer",
      company: "HireHub Featured",
      location: "India",
      type: "Entry Level",
      skills: "HTML · CSS · JavaScript · Node.js",
    },
    {
      icon: "📋",
      title: "Data Entry Operator",
      company: "HireHub Featured",
      location: "Remote",
      type: "Full Time",
      skills: "Typing · MS Excel · MS Word",
    },
  ];

  return (
    <div className="hirehub">
      <nav className="navbar">
        <Link to="/" className="brand">
          Hire<span>Hub</span>
        </Link>

        <div className="nav-links">
          <Link to="/" className="active">Home</Link>
          <Link to="/jobs">Find Jobs</Link>
          <a href="#categories">Categories</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-buttons">
          <Link to="/login" className="login-btn">
            Login
          </Link>
          <Link to="/signup" className="signup-btn">
            Get Started <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="hero-tag">
              <span className="tag-dot"></span>
              YOUR NEXT CHAPTER STARTS HERE
            </div>

            <h1>
              Find work that
              <br />
              <span>moves you forward.</span>
            </h1>

            <p className="hero-description">
              Discover exciting opportunities, connect with great
              companies, and take the next step in your career
              with HireHub.
            </p>

            <form className="search-box" onSubmit={handleSearch}>
              <label className="search-field">
                <span className="field-icon">⌕</span>
                <span className="field-content">
                  <span className="field-label">WHAT ARE YOU LOOKING FOR?</span>
                  <input
                    type="text"
                    placeholder="Job title or keyword"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </span>
              </label>

              <span className="search-divider"></span>

              <label className="search-field">
                <span className="field-icon">⌖</span>
                <span className="field-content">
                  <span className="field-label">LOCATION</span>
                  <input
                    type="text"
                    placeholder="City or remote"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </span>
              </label>

              <button type="submit" className="search-btn">
                Search Jobs <span aria-hidden="true">→</span>
              </button>
            </form>

            <p className="popular">
              <strong>Popular:</strong>{" "}
              <button type="button" onClick={() => {
                setKeyword("Frontend Developer");
              }}>
                Frontend Developer
              </button>
              <button type="button" onClick={() => {
                setKeyword("Data Entry");
              }}>
                Data Entry
              </button>
              <button type="button" onClick={() => {
                setKeyword("Web Developer");
              }}>
                Web Developer
              </button>
            </p>
          </div>

          <div className="hero-visual">
            <div className="visual-orb orb-one"></div>
            <div className="visual-orb orb-two"></div>

            <div className="opportunity-card">
              <div className="opportunity-top">
                <div className="briefcase">💼</div>
                <span className="live-badge">
                  <span></span> Career opportunities
                </span>
              </div>

              <h3>Your future looks bright.</h3>
              <p>One great opportunity can change everything.</p>

              <div className="mini-job">
                <div className="mini-job-icon">🚀</div>
                <div>
                  <strong>Start your journey</strong>
                  <span>Explore roles that fit you</span>
                </div>
                <span className="mini-arrow">↗</span>
              </div>

              <div className="opportunity-bottom">
                <div>
                  <strong>Find</strong>
                  <span>your next role</span>
                </div>
                <div>
                  <strong>Build</strong>
                  <span>your future</span>
                </div>
              </div>
            </div>

            <div className="floating-note note-top">
              <span>✨</span>
              <div>
                <strong>New possibilities</strong>
                <small>Start exploring today</small>
              </div>
            </div>

            <div className="floating-note note-bottom">
              <span>🎯</span>
              <div>
                <strong>Your next goal</strong>
                <small>One step at a time</small>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <p>A smarter way to discover your next opportunity</p>
          <div className="trust-items">
            <span>✓ Easy job discovery</span>
            <span>✓ Opportunities for freshers</span>
            <span>✓ Simple application process</span>
          </div>
        </section>

        <section className="categories-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">EXPLORE BY INTEREST</span>
              <h2>Find your perfect career path.</h2>
              <p>Explore different fields and discover where you belong.</p>
            </div>
            <Link to="/jobs" className="text-link">
              Explore all jobs <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <Link
                to="/jobs"
                className="category-card"
                key={category.title}
              >
                <div className="category-icon">{category.icon}</div>
                <h3>{category.title}</h3>
                <p>{category.count}</p>
                <span className="category-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="featured-section" id="jobs">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">HANDPICKED FOR YOU</span>
              <h2>Explore opportunities.</h2>
              <p>Take a look at a few example roles to get started.</p>
            </div>
            <Link to="/jobs" className="text-link">
              Browse all jobs <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="featured-grid">
            {featuredJobs.map((job) => (
              <article className="featured-job-card" key={job.title}>
                <div className="job-card-top">
                  <div className="job-company-icon">{job.icon}</div>
                  <span className="job-type">{job.type}</span>
                </div>

                <h3>{job.title}</h3>
                <p className="job-company">{job.company}</p>

                <div className="job-location">
                  <span aria-hidden="true">⌖</span> {job.location}
                </div>

                <div className="job-skills">{job.skills}</div>

                <Link to="/jobs" className="job-view-btn">
                  Explore jobs <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>

          <div className="jobs-cta">
            <div>
              <h3>Your next opportunity could be waiting.</h3>
              <p>Explore the jobs available on HireHub.</p>
            </div>
            <Link to="/jobs" className="signup-btn">
              Find Jobs <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-symbol">H.</div>
          <div className="about-copy">
            <span className="section-eyebrow">ABOUT HIREHUB</span>
            <h2>Good opportunities.<br />Better possibilities.</h2>
            <p>
              HireHub helps job seekers discover career opportunities
              and connect with the roles that match their goals.
              Whether you are starting out or looking for your next
              move, your journey starts here.
            </p>
            <Link to="/jobs" className="text-link">
              Start exploring <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="about-highlight">
            <span className="highlight-icon">🌟</span>
            <h3>Make your next move count.</h3>
            <p>Discover opportunities. Grow your skills. Build your future.</p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="brand">
              Hire<span>Hub</span>
            </Link>
            <p>Discover opportunities. Build your future.</p>
          </div>

          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/jobs">Find Jobs</Link>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 HireHub. All rights reserved.</span>
          <span>Built for your next career move.</span>
        </div>
      </footer>
    </div>
  );
}

export default Home;
