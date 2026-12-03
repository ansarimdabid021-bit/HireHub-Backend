
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./MyApplications.css";

const APPLICATIONS_API = `${import.meta.env.VITE_API_URL}/api/applications`;

function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchApplications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(APPLICATIONS_API);

      if (!response.ok) {
        throw new Error("Failed to load applications");
      }

      const data = await response.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Applications load nahi hui. Backend server check karo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatus = (status) => {
    const normalized = String(status || "Pending").toLowerCase();

    if (normalized === "shortlisted") return "Shortlisted";
    if (normalized === "accepted") return "Accepted";
    if (normalized === "rejected") return "Rejected";

    return "Pending";
  };

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((app) => {
      const matchesSearch = [
        app.jobTitle,
        app.company,
        app.name,
        app.email,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(app.status) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter(
        (app) => getStatus(app.status) === "Pending"
      ).length,
      shortlisted: applications.filter(
        (app) => getStatus(app.status) === "Shortlisted"
      ).length,
      accepted: applications.filter(
        (app) => getStatus(app.status) === "Accepted"
      ).length,
      rejected: applications.filter(
        (app) => getStatus(app.status) === "Rejected"
      ).length,
    };
  }, [applications]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    return getStatus(status).toLowerCase();
  };

  return (
    <main className="applications-page">
      {/* Navigation */}
      <header className="applications-topbar">
        <Link to="/" className="applications-brand">
          <span className="brand-mark">H</span>
          <span>
            Hire<span className="brand-highlight">Hub</span>
          </span>
        </Link>

        <nav className="applications-nav">
          <Link to="/">Home</Link>
          <Link to="/jobs">Browse Jobs</Link>
          <Link to="/my-applications" className="nav-active">
            My Applications
          </Link>
        </nav>

        <Link to="/jobs" className="topbar-action">
          Find a Job <span aria-hidden="true">↗</span>
        </Link>
      </header>

      {/* Hero Section */}
      <section className="applications-hero">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <span className="hero-eyebrow-dot"></span>
            YOUR CAREER DASHBOARD
          </span>

          <h1>
            My <span>Applications</span>
          </h1>

          <p>
            Track your job applications, check their latest status
            and stay updated on your career journey.
          </p>

          <Link to="/jobs" className="browse-jobs-btn">
            Explore More Jobs <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="hero-decoration" aria-hidden="true">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-orbit orbit-three"></div>
          <div className="hero-center-icon">H</div>
        </div>
      </section>

      {/* Statistics */}
      <section className="applications-stats">
        <div className="application-stat-card stat-total">
          <div className="stat-top">
            <span className="stat-icon">▤</span>
            <span className="stat-label">All Applications</span>
          </div>
          <h2>{counts.total}</h2>
          <p>Your submitted applications</p>
        </div>

        <div className="application-stat-card stat-pending">
          <div className="stat-top">
            <span className="stat-icon">◷</span>
            <span className="stat-label">Pending</span>
          </div>
          <h2>{counts.pending}</h2>
          <p>Awaiting a decision</p>
        </div>

        <div className="application-stat-card stat-shortlisted">
          <div className="stat-top">
            <span className="stat-icon">✦</span>
            <span className="stat-label">Shortlisted</span>
          </div>
          <h2>{counts.shortlisted}</h2>
          <p>Selected for consideration</p>
        </div>

        <div className="application-stat-card stat-accepted">
          <div className="stat-top">
            <span className="stat-icon">✓</span>
            <span className="stat-label">Accepted</span>
          </div>
          <h2>{counts.accepted}</h2>
          <p>Successful applications</p>
        </div>

        <div className="application-stat-card stat-rejected">
          <div className="stat-top">
            <span className="stat-icon">×</span>
            <span className="stat-label">Rejected</span>
          </div>
          <h2>{counts.rejected}</h2>
          <p>Not selected this time</p>
        </div>
      </section>

      {/* Application List Header */}
      <section className="applications-section">
        <div className="applications-section-heading">
          <div>
            <span className="section-eyebrow">APPLICATION TRACKER</span>
            <h2>Your Job Applications</h2>
            <p>
              Manage and review the jobs you have applied for.
            </p>
          </div>

          <Link to="/jobs" className="section-browse-link">
            + Find Jobs
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="applications-toolbar">
          <div className="applications-search-wrap">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              className="applications-search"
              placeholder="Search job, company, name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search applications"
            />

            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="applications-filter-wrap">
            <label htmlFor="application-status-filter">
              Status:
            </label>
            <select
              id="application-status-filter"
              className="applications-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="applications-state">
            <div className="applications-spinner"></div>
            <h3>Loading your applications</h3>
            <p>Please wait while we fetch your application details.</p>
          </div>
        ) : error ? (
          /* Error State */
          <div className="no-applications error-state">
            <div className="empty-state-icon">!</div>
            <h2>Unable to Load Applications</h2>
            <p>{error}</p>
            <button type="button" onClick={fetchApplications}>
              Try Again
            </button>
          </div>
        ) : applications.length === 0 ? (
          /* No Applications */
          <div className="no-applications">
            <div className="empty-state-icon">▤</div>
            <h2>No Applications Yet</h2>
            <p>
              You have not applied for any jobs yet. Explore available
              opportunities and take the next step in your career.
            </p>
            <Link to="/jobs" className="browse-jobs-btn">
              Explore Jobs <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : filteredApplications.length === 0 ? (
          /* No Search Results */
          <div className="no-applications">
            <div className="empty-state-icon">⌕</div>
            <h2>No Matching Applications</h2>
            <p>
              No applications match your search or selected status.
              Try changing your search or filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          /* Applications Grid */
          <>
            <div className="applications-results">
              Showing <strong>{filteredApplications.length}</strong>
              {" "}of <strong>{applications.length}</strong> applications
            </div>

            <div className="applications-list">
              {filteredApplications.map((app, index) => {
                const status = getStatus(app.status);

                return (
                  <article
                    className="application-card"
                    key={app._id || app.applicationId || index}
                  >
                    <div className="application-card-top">
                      <div className="company-avatar">
                        {String(app.company || "C")
                          .trim()
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <span
                        className={`application-status status-${getStatusClass(
                          status
                        )}`}
                      >
                        <span className="status-dot"></span>
                        {status}
                      </span>
                    </div>

                    <div className="application-job-info">
                      <h3>{app.jobTitle || "Job Application"}</h3>
                      <p className="application-company">
                        {app.company || "Company not available"}
                      </p>
                    </div>

                    <div className="application-divider"></div>

                    <div className="application-details">
                      <div className="application-detail-row">
                        <span className="detail-icon">♙</span>
                        <div>
                          <span className="detail-label">Applicant</span>
                          <p>{app.name || "Not available"}</p>
                        </div>
                      </div>

                      <div className="application-detail-row">
                        <span className="detail-icon">@</span>
                        <div>
                          <span className="detail-label">Email Address</span>
                          <p>{app.email || "Not available"}</p>
                        </div>
                      </div>

                      <div className="application-detail-row">
                        <span className="detail-icon">▤</span>
                        <div>
                          <span className="detail-label">Resume</span>
                          <p>{app.resumeName || "Not available"}</p>
                        </div>
                      </div>

                      <div className="application-detail-row">
                        <span className="detail-icon">◷</span>
                        <div>
                          <span className="detail-label">Applied On</span>
                          <p>{formatDate(app.appliedAt)}</p>
                        </div>
                      </div>
                    </div>

                    <div className="application-card-footer">
                      <span className="application-reference">
                        APPLICATION #{String(
                          app._id || app.applicationId || index + 1
                        ).slice(-6).toUpperCase()}
                      </span>
                      <span className="application-footer-status">
                        {status === "Accepted"
                          ? "Application accepted"
                          : status === "Rejected"
                          ? "Application closed"
                          : status === "Shortlisted"
                          ? "Under consideration"
                          : "Awaiting update"}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Footer */}
      <footer className="applications-footer">
        <p>
          © {new Date().getFullYear()} HireHub. Built for your next
          career move.
        </p>
        <Link to="/jobs">Discover Opportunities ↗</Link>
      </footer>
    </main>
  );
}

export default MyApplications;
