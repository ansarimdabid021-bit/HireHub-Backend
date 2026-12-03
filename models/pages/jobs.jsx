
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./jobs.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/jobs`;

const normalize = (value = "") =>
  String(value).toLowerCase().replace(/[\s_-]+/g, "").trim();

const cleanDescription = (value = "") =>
  String(value)
    .replace(/^\s*#{1,6}\s*/gm, "")
    .replace(/^\s*Job Description\s*:?\s*/i, "")
    .trim();

function Jobs() {
  const routerLocation = useLocation();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(
    routerLocation.state?.keyword || ""
  );
  const [location, setLocation] = useState(
    routerLocation.state?.location || ""
  );
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [retryCount, setRetryCount] = useState(0);

  const categories = [
    "All",
    "Full Time",
    "Part Time",
    "Internship",
    "Remote",
  ];

  useEffect(() => {
    const controller = new AbortController();

    const fetchJobs = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Unable to load jobs (${response.status})`);
        }

        const data = await response.json();

        const jobList = Array.isArray(data)
          ? data
          : Array.isArray(data.jobs)
          ? data.jobs
          : [];

        setJobs(jobList);
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Fetch jobs error:", err);
        setError(
          "Jobs load nahi ho rahi hain. Backend server check karke dobara try karein."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchJobs();

    return () => controller.abort();
  }, [retryCount]);

  const filteredJobs = jobs.filter((job) => {
    const title = String(job.title || "");
    const company = String(job.company || "");
    const jobLocation = String(job.location || "");
    const description = String(job.description || "");
    const jobType = String(job.type || job.jobType || "");

    const query = search.trim().toLowerCase();
    const place = location.trim().toLowerCase();

    const matchesSearch =
      !query ||
      title.toLowerCase().includes(query) ||
      company.toLowerCase().includes(query) ||
      description.toLowerCase().includes(query);

    const matchesLocation =
      !place || jobLocation.toLowerCase().includes(place);

    const normalizedType = normalize(jobType);

    const matchesCategory =
      category === "All" ||
      normalizedType.includes(normalize(category)) ||
      (category === "Remote" &&
        jobLocation.toLowerCase().includes("remote"));

    return matchesSearch && matchesLocation && matchesCategory;
  });

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sort === "az") {
      return String(a.title || "").localeCompare(String(b.title || ""));
    }

    if (sort === "za") {
      return String(b.title || "").localeCompare(String(a.title || ""));
    }

    return 0;
  });

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setCategory("All");
    setSort("default");
  };

  const scrollToJobs = () => {
    document.querySelector(".jobs-main")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="jobs-page">
      {/* Navigation */}
      <nav className="jobs-navbar">
        <Link to="/" className="jobs-logo" aria-label="HireHub home">
          Hire<span>Hub</span>
        </Link>

        <div className="jobs-nav-links">
          <Link to="/">Home</Link>
          <Link to="/jobs" className="active">
            Find Jobs
          </Link>
          <Link to="/#about">About</Link>
        </div>

        <div className="jobs-nav-actions">
          <Link to="/login">Login</Link>
          <Link to="/signup" className="jobs-signup">
            Sign Up <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="jobs-hero">
        <div className="jobs-hero-content">
          <span className="jobs-tag">
            <span className="tag-dot" />
            YOUR NEXT OPPORTUNITY
          </span>

          <h1>
            Find work that
            <span> moves you forward.</span>
          </h1>

          <p>
            Discover opportunities, connect with employers and take
            the next step in your career with HireHub.
          </p>

          <div className="hero-highlights">
            <span><b>✓</b> Explore opportunities</span>
            <span><b>✓</b> Find your next role</span>
          </div>
        </div>

        <div className="jobs-hero-card">
          <div className="hero-card-top">
            <div className="hero-icon" aria-hidden="true">💼</div>
            <span className="live-indicator">Career opportunities</span>
          </div>

          <h3>Your next chapter starts here.</h3>

          <p>
            The right opportunity can take your career further.
            Start exploring today.
          </p>

          <div className="hero-stats">
            <div>
              <strong>{jobs.length}</strong>
              <small>Available jobs</small>
            </div>
            <div>
              <strong>{filteredJobs.length}</strong>
              <small>Matching jobs</small>
            </div>
          </div>

          <button
            type="button"
            className="hero-browse-btn"
            onClick={scrollToJobs}
          >
            Browse opportunities <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="hero-decoration hero-decoration-one" />
        <div className="hero-decoration hero-decoration-two" />
      </section>

      {/* Search */}
      <section className="jobs-search-section" aria-label="Search jobs">
        <div className="jobs-search-box">
          <label className="search-field">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <span className="search-input-wrap">
              <small>What are you looking for?</small>
              <input
                type="search"
                placeholder="Job title or company"
                aria-label="Search job title, keyword or company"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") scrollToJobs();
                }}
              />
            </span>
          </label>

          <div className="search-divider" />

          <label className="search-field">
            <span className="search-icon location-icon" aria-hidden="true">
              ⌖
            </span>
            <span className="search-input-wrap">
              <small>Where?</small>
              <input
                type="search"
                placeholder="City or location"
                aria-label="Search job location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") scrollToJobs();
                }}
              />
            </span>
          </label>

          <button
            type="button"
            className="jobs-search-btn"
            onClick={scrollToJobs}
          >
            Search Jobs <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      {/* Job Listings */}
      <main className="jobs-main">
        <div className="jobs-heading">
          <div className="jobs-heading-copy">
            <span className="section-eyebrow">FIND YOUR NEXT ROLE</span>
            <h2>Latest job openings<span>.</span></h2>
            <p>Explore roles that match your skills and ambitions.</p>
          </div>

          <label className="sort-control">
            <span>Sort by</span>
            <select
              aria-label="Sort jobs"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="default">Recommended</option>
              <option value="az">Title: A to Z</option>
              <option value="za">Title: Z to A</option>
            </select>
          </label>
        </div>

        <div className="jobs-toolbar">
          <div className="jobs-categories" aria-label="Filter by job type">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "selected" : ""}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {(search || location || category !== "All" || sort !== "default") && (
            <button
              type="button"
              className="clear-filters-btn"
              onClick={clearFilters}
            >
              Clear filters <span aria-hidden="true">×</span>
            </button>
          )}
        </div>

        <div className="jobs-results" aria-live="polite">
          <p>
            Showing <strong>{sortedJobs.length}</strong> of{" "}
            <strong>{jobs.length}</strong> opportunities
          </p>
          <span className="results-status">
            <span /> Job listings
          </span>
        </div>

        {loading && (
          <div className="jobs-state" role="status">
            <div className="jobs-spinner" />
            <h3>Finding opportunities...</h3>
            <p>Please wait while we load the latest jobs.</p>
          </div>
        )}

        {!loading && error && (
          <div className="jobs-state" role="alert">
            <div className="state-icon">!</div>
            <h3>Unable to load jobs</h3>
            <p>{error}</p>
            <button
              type="button"
              className="state-action"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="jobs-grid">
            {sortedJobs.length > 0 ? (
              sortedJobs.map((job, index) => {
                const jobId = job._id || job.id;
                const title = job.title || "Untitled Position";
                const company = job.company || "Company not specified";
                const jobType = job.type || job.jobType || "Full Time";
                const jobLocation = job.location || "Location not specified";
                const salary = job.salary || "Salary not disclosed";
                const description = cleanDescription(job.description || "");

                return (
                  <article
                    className="job-card"
                    key={jobId || `${title}-${company}-${index}`}
                  >
                    <div className="job-card-top">
                      <div className="company-logo" aria-hidden="true">
                        {company.trim().charAt(0).toUpperCase() || "C"}
                      </div>
                      <span className="job-type">{jobType}</span>
                    </div>

                    <div className="job-card-content">
                      <h3>{title}</h3>
                      <h4>{company}</h4>

                      <div className="job-info">
                        <span>
                          <span aria-hidden="true">⌖</span> {jobLocation}
                        </span>
                        <span>
                          <span aria-hidden="true">₹</span> {salary}
                        </span>
                      </div>

                      {description && (
                        <p className="job-description">{description}</p>
                      )}
                    </div>

                    <div className="job-card-bottom">
                      <span className="job-label">{jobType}</span>

                      {jobId ? (
                        <Link
                          to={`/jobs/${jobId}`}
                          className="view-job-btn"
                        >
                          View Details <span aria-hidden="true">→</span>
                        </Link>
                      ) : (
                        <span className="job-label">
                          Details unavailable
                        </span>
                      )}
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="jobs-state no-jobs">
                <div className="state-icon">⌕</div>
                <h3>No jobs found</h3>
                <p>
                  Try another keyword, location or job type to find
                  more opportunities.
                </p>
                <button
                  type="button"
                  className="state-action"
                  onClick={clearFilters}
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="jobs-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Link to="/" className="jobs-logo">
              Hire<span>Hub</span>
            </Link>
            <p>Connecting talented people with great opportunities.</p>
          </div>

          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/jobs">Find Jobs</Link>
            <Link to="/login">Login</Link>
            <Link to="/signup">Create Account</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} HireHub. All rights reserved.</small>
          <small>Build your future with confidence.</small>
        </div>
      </footer>
    </div>
  );
}

export default Jobs;
