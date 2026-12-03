
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./AdminDashboard.css";

const APPLICATIONS_API = `${import.meta.env.VITE_API_URL}/api/applications`;
const JOBS_API = `${import.meta.env.VITE_API_URL}/api/jobs`;

const emptyJob = {
  title: "",
  company: "",
  location: "",
  salary: "",
  description: "",
  requirements: "",
  jobType: "Full-time",
};

const navItems = [
  { label: "Overview", path: "/admin", icon: "◫" },
  { label: "Browse Jobs", path: "/jobs", icon: "▤" },
  { label: "My Applications", path: "/my-applications", icon: "▣" },
  { label: "Home", path: "/", icon: "⌂" },
];

function formatDate(date) {
  if (!date) return "Not available";

  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "Not available"
    : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "AP"
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [error, setError] = useState("");
  const [jobMessage, setJobMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [savingJob, setSavingJob] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState(emptyJob);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(APPLICATIONS_API);
      if (!response.ok) throw new Error("Could not fetch applications.");

      const data = await response.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not fetch applications.");
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      setJobsLoading(true);

      const response = await fetch(JOBS_API);
      if (!response.ok) throw new Error("Could not fetch jobs.");

      const data = await response.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setJobMessage(err.message || "Could not fetch jobs.");
    } finally {
      setJobsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    fetchJobs();
  }, []);

  useEffect(() => {
    if (!selectedApplication) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSelectedApplication(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedApplication]);

  const updateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      setError("");

      const response = await fetch(`${APPLICATIONS_API}/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to update status.");
      }

      setApplications((previous) =>
        previous.map((app) => (app._id === id ? data.application : app))
      );

      setSelectedApplication((previous) =>
        previous?._id === id ? data.application : previous
      );
    } catch (err) {
      setError(err.message || "Could not update status.");
      await fetchApplications();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleJobInput = (event) => {
    const { name, value } = event.target;
    setJobForm((previous) => ({ ...previous, [name]: value }));
  };

  const resetJobForm = () => {
    setJobForm({ ...emptyJob });
    setEditingJobId(null);
  };

  const saveJob = async (event) => {
    event.preventDefault();

    try {
      setSavingJob(true);
      setJobMessage("");

      const payload = {
        ...jobForm,
        requirements: jobForm.requirements
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const url = editingJobId
        ? `${JOBS_API}/${editingJobId}`
        : JOBS_API;

      const response = await fetch(url, {
        method: editingJobId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not save job.");
      }

      setJobMessage(
        editingJobId
          ? "Job updated successfully!"
          : "Job added successfully!"
      );

      resetJobForm();
      await fetchJobs();
    } catch (err) {
      setJobMessage(err.message || "Could not save job.");
    } finally {
      setSavingJob(false);
    }
  };

  const startEditing = (job) => {
    setEditingJobId(job._id);
    setJobForm({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      salary: job.salary || "",
      description: job.description || "",
      requirements: Array.isArray(job.requirements)
        ? job.requirements.join(", ")
        : "",
      jobType: job.jobType || "Full-time",
    });

    document.getElementById("job-management")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      setJobMessage("");

      const response = await fetch(`${JOBS_API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not delete job.");
      }

      setJobMessage("Job deleted successfully!");
      if (editingJobId === id) resetJobForm();
      await fetchJobs();
    } catch (err) {
      setJobMessage(err.message || "Could not delete job.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("hirehubAdminLoggedIn");
    navigate("/admin-login");
  };

  const pending = applications.filter(
    (app) => (app.status || "Pending") === "Pending"
  ).length;

  const shortlisted = applications.filter(
    (app) => app.status === "Shortlisted"
  ).length;

  const rejected = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  const accepted = applications.filter(
    (app) => app.status === "Accepted"
  ).length;

  const filteredApplications = applications.filter((app) => {
    const searchableText = [
      app.name,
      app.email,
      app.jobTitle,
      app.company,
      app.phone,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "All" ||
      (app.status || "Pending") === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    { title: "Total Applications", value: applications.length, icon: "▣", color: "blue", note: "All received applications" },
    { title: "Pending Review", value: pending, icon: "◷", color: "amber", note: "Awaiting your decision" },
    { title: "Shortlisted", value: shortlisted, icon: "✓", color: "green", note: "Candidates shortlisted" },
    { title: "Accepted", value: accepted, icon: "✦", color: "purple", note: "Successful applications" },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <span className="brand-mark">H</span>
          <span>
            <strong>HireHub</strong>
            <small>ADMIN CONSOLE</small>
          </span>
        </Link>

        <div className="sidebar-caption">WORKSPACE</div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map((item) => {
            const active =
              item.path === "/admin"
                ? location.pathname === "/admin"
                : location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`admin-nav-link ${active ? "active" : ""}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {active && <span className="nav-active-dot" />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span className="help-symbol">?</span>
            <div>
              <strong>Need assistance?</strong>
              <p>Manage your workspace here.</p>
            </div>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            <span>↪</span> Sign out
          </button>

          <div className="sidebar-version">HIREHUB • ADMIN PANEL</div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-context">
            <span className="breadcrumb-muted">Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <span>Overview</span>
          </div>

          <div className="topbar-right">
            <span className="admin-online-dot" />
            <span className="admin-online-text">System operational</span>
            <div className="admin-avatar">A</div>
          </div>
        </header>

        <div className="admin-content">
          <section className="admin-welcome">
            <div>
              <span className="eyebrow">YOUR WORKSPACE</span>
              <h1>Dashboard overview</h1>
              <p>
                Track applications, manage job listings, and find your next
                great candidate.
              </p>
            </div>

            <button
              className="dashboard-refresh"
              onClick={() => {
                fetchApplications();
                fetchJobs();
              }}
              disabled={loading || jobsLoading}
            >
              <span className="refresh-icon">↻</span>
              {loading || jobsLoading ? "Refreshing..." : "Refresh data"}
            </button>
          </section>

          {error && (
            <div className="admin-alert" role="alert">
              <span>!</span>
              <p>{error}</p>
              <button onClick={() => setError("")} aria-label="Dismiss error">
                ×
              </button>
            </div>
          )}

          <section className="admin-stats" aria-label="Application statistics">
            {stats.map((stat) => (
              <article
                className={`admin-stat-card stat-${stat.color}`}
                key={stat.title}
              >
                <div className="stat-card-top">
                  <span className="stat-icon">{stat.icon}</span>
                  <span className="stat-label">{stat.title}</span>
                </div>
                <div className="stat-number-row">
                  <h2>{stat.value}</h2>
                  <span className="stat-indicator">LIVE</span>
                </div>
                <p className="stat-note">{stat.note}</p>
              </article>
            ))}
          </section>

          <section className="admin-overview-strip">
            <div className="overview-strip-item">
              <span className="strip-icon">▤</span>
              <div>
                <span>Active job listings</span>
                <strong>{jobsLoading ? "—" : jobs.length}</strong>
              </div>
            </div>
            <div className="overview-strip-item">
              <span className="strip-icon strip-icon-rejected">×</span>
              <div>
                <span>Rejected applications</span>
                <strong>{rejected}</strong>
              </div>
            </div>
            <div className="overview-strip-item">
              <span className="strip-icon strip-icon-blue">◷</span>
              <div>
                <span>Latest application</span>
                <strong>
                  {applications.length
                    ? formatDate(
                        applications.reduce((latest, app) => {
                          const current = new Date(
                            app.appliedAt || app.createdAt || 0
                          ).getTime();
                          const previous = new Date(
                            latest.appliedAt || latest.createdAt || 0
                          ).getTime();
                          return current > previous ? app : latest;
                        }).appliedAt ||
                          applications[0]?.createdAt
                      )
                    : "No applications"}
                </strong>
              </div>
            </div>
          </section>

          <section className="admin-panel admin-applications">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">CANDIDATE PIPELINE</span>
                <h2>Applications</h2>
                <p>Review applicants and manage their progress.</p>
              </div>
              <span className="panel-count">
                {filteredApplications.length} results
              </span>
            </div>

            <div className="admin-filters">
              <div className="admin-search">
                <span className="search-icon">⌕</span>
                <input
                  type="search"
                  placeholder="Search name, email, job..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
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

              <select
                className="status-filter"
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
                aria-label="Filter by application status"
              >
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
                <option value="Accepted">Accepted</option>
              </select>

              <button
                className="filter-refresh"
                onClick={fetchApplications}
                disabled={loading}
              >
                ↻ <span>{loading ? "Loading" : "Refresh"}</span>
              </button>
            </div>

            <div className="application-table-wrap">
              {loading ? (
                <div className="admin-state">
                  <span className="state-spinner" />
                  <p>Loading applications...</p>
                </div>
              ) : filteredApplications.length === 0 ? (
                <div className="admin-state">
                  <span className="empty-state-icon">▤</span>
                  <h3>No applications found</h3>
                  <p>Try another search or change the status filter.</p>
                  {(search || filterStatus !== "All") && (
                    <button
                      className="text-action"
                      onClick={() => {
                        setSearch("");
                        setFilterStatus("All");
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <table className="application-table">
                  <thead>
                    <tr>
                      <th>APPLICANT</th>
                      <th>POSITION</th>
                      <th>APPLIED ON</th>
                      <th>STATUS</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.map((app) => {
                      const status = app.status || "Pending";

                      return (
                        <tr key={app._id}>
                          <td>
                            <div className="applicant-cell">
                              <span className="applicant-avatar">
                                {getInitials(app.name)}
                              </span>
                              <div className="applicant-info">
                                <strong>{app.name || "Unknown applicant"}</strong>
                                <span>{app.email || "No email provided"}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="position-cell">
                              <strong>{app.jobTitle || "Job application"}</strong>
                              <span>{app.company || "Company not specified"}</span>
                            </div>
                          </td>
                          <td className="date-cell">
                            {formatDate(app.appliedAt || app.createdAt)}
                          </td>
                          <td>
                            <span
                              className={`status-badge ${status.toLowerCase()}`}
                            >
                              <span className="status-dot" />
                              {status}
                            </span>
                          </td>
                          <td>
                            <button
                              className="view-application-btn"
                              onClick={() => setSelectedApplication(app)}
                            >
                              View details <span>↗</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="table-footer">
              <span>
                Showing <strong>{filteredApplications.length}</strong> of{" "}
                <strong>{applications.length}</strong> applications
              </span>
              <span className="footer-live-dot">● Data from HireHub API</span>
            </div>
          </section>

          <section className="admin-panel admin-jobs" id="job-management">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">HIRING WORKSPACE</span>
                <h2>Job management</h2>
                <p>Create, edit and maintain your job listings.</p>
              </div>
              <span className="panel-count">
                {jobs.length} {jobs.length === 1 ? "job" : "jobs"}
              </span>
            </div>

            {jobMessage && (
              <div className="job-message" role="status">
                <span>{jobMessage.toLowerCase().includes("success") ? "✓" : "!"}</span>
                {jobMessage}
                <button
                  onClick={() => setJobMessage("")}
                  aria-label="Dismiss message"
                >
                  ×
                </button>
              </div>
            )}

            <form className="job-form" onSubmit={saveJob}>
              <div className="job-form-heading">
                <span className="job-form-icon">{editingJobId ? "✎" : "+"}</span>
                <div>
                  <h3>{editingJobId ? "Edit job listing" : "Create a new job"}</h3>
                  <p>
                    {editingJobId
                      ? "Update the information for this position."
                      : "Add a position to your HireHub job board."}
                  </p>
                </div>
              </div>

              <div className="job-form-grid">
                <label className="form-field">
                  <span>Job title <b>*</b></span>
                  <input
                    name="title"
                    placeholder="e.g. Frontend Developer"
                    value={jobForm.title}
                    onChange={handleJobInput}
                    required
                  />
                </label>

                <label className="form-field">
                  <span>Company name <b>*</b></span>
                  <input
                    name="company"
                    placeholder="e.g. HireHub Technologies"
                    value={jobForm.company}
                    onChange={handleJobInput}
                    required
                  />
                </label>

                <label className="form-field">
                  <span>Location</span>
                  <input
                    name="location"
                    placeholder="e.g. Gurugram / Remote"
                    value={jobForm.location}
                    onChange={handleJobInput}
                  />
                </label>

                <label className="form-field">
                  <span>Salary</span>
                  <input
                    name="salary"
                    placeholder="e.g. ₹15,000/month"
                    value={jobForm.salary}
                    onChange={handleJobInput}
                  />
                </label>

                <label className="form-field">
                  <span>Employment type</span>
                  <select
                    name="jobType"
                    value={jobForm.jobType}
                    onChange={handleJobInput}
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Internship</option>
                    <option>Contract</option>
                    <option>Remote</option>
                  </select>
                </label>

                <label className="form-field">
                  <span>Requirements</span>
                  <input
                    name="requirements"
                    placeholder="React, JavaScript, CSS"
                    value={jobForm.requirements}
                    onChange={handleJobInput}
                  />
                  <small>Separate each requirement with a comma.</small>
                </label>

                <label className="form-field form-field-full">
                  <span>Job description <b>*</b></span>
                  <textarea
                    name="description"
                    placeholder="Describe the role, responsibilities and ideal candidate..."
                    value={jobForm.description}
                    onChange={handleJobInput}
                    required
                  />
                </label>
              </div>

              <div className="job-form-actions">
                <button
                  className="job-btn job-btn-primary"
                  type="submit"
                  disabled={savingJob}
                >
                  {savingJob
                    ? "Saving..."
                    : editingJobId
                    ? "Save changes →"
                    : "Publish job →"}
                </button>
                {editingJobId && (
                  <button
                    className="job-btn job-btn-cancel"
                    type="button"
                    onClick={resetJobForm}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>

            <div className="jobs-list-heading">
              <div>
                <h3>Published listings</h3>
                <p>Manage the jobs currently returned by your API.</p>
              </div>
              <button
                className="filter-refresh"
                onClick={fetchJobs}
                disabled={jobsLoading}
              >
                ↻ <span>{jobsLoading ? "Loading" : "Refresh jobs"}</span>
              </button>
            </div>

            {jobsLoading ? (
              <div className="admin-state compact-state">
                <span className="state-spinner" />
                <p>Loading jobs...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="admin-state">
                <span className="empty-state-icon">▤</span>
                <h3>No jobs published yet</h3>
                <p>Create your first listing using the form above.</p>
              </div>
            ) : (
              <div className="admin-jobs-grid">
                {jobs.map((job) => (
                  <article className="admin-job-card" key={job._id}>
                    <div className="job-card-heading">
                      <span className="job-card-icon">▤</span>
                      <span className="job-type-badge">
                        {job.jobType || "Full-time"}
                      </span>
                    </div>

                    <h3>{job.title}</h3>
                    <p className="job-card-company">{job.company}</p>

                    <div className="job-meta-grid">
                      <span>⌖ {job.location || "Location not specified"}</span>
                      <span>₹ {job.salary || "Salary not specified"}</span>
                    </div>

                    <p className="job-card-description">
                      {job.description || "No description provided."}
                    </p>

                    <div className="job-requirements">
                      <strong>Requirements</strong>
                      <p>
                        {Array.isArray(job.requirements)
                          ? job.requirements.join(", ") || "Not specified"
                          : job.requirements || "Not specified"}
                      </p>
                    </div>

                    <div className="job-card-actions">
                      <button
                        className="job-btn job-btn-edit"
                        onClick={() => startEditing(job)}
                      >
                        ✎ Edit
                      </button>
                      <button
                        className="job-btn job-btn-delete"
                        onClick={() => deleteJob(job._id)}
                      >
                        × Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <footer className="admin-footer">
            <span>© {new Date().getFullYear()} HireHub Admin</span>
            <span>Built for better hiring.</span>
          </footer>
        </div>
      </main>

      {selectedApplication && (
        <div
          className="application-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedApplication(null);
            }
          }}
        >
          <section
            className="application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
          >
            <div className="modal-heading">
              <div>
                <span className="section-kicker">CANDIDATE PROFILE</span>
                <h2 id="application-modal-title">Application details</h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelectedApplication(null)}
                aria-label="Close application details"
              >
                ×
              </button>
            </div>

            <div className="modal-applicant-banner">
              <span className="modal-avatar">
                {getInitials(selectedApplication.name)}
              </span>
              <div>
                <h3>{selectedApplication.name || "Unknown applicant"}</h3>
                <p>{selectedApplication.email || "No email provided"}</p>
                <span
                  className={`status-badge ${(selectedApplication.status || "Pending").toLowerCase()}`}
                >
                  <span className="status-dot" />
                  {selectedApplication.status || "Pending"}
                </span>
              </div>
            </div>

            <div className="modal-section">
              <h4>Contact information</h4>
              <div className="modal-detail-grid">
                <Detail label="Phone" value={selectedApplication.phone} />
                <Detail label="City" value={selectedApplication.city} />
                <Detail label="LinkedIn" value={selectedApplication.linkedinUrl} link />
                <Detail label="Portfolio / GitHub" value={selectedApplication.portfolioUrl} link />
              </div>
            </div>

            <div className="modal-section">
              <h4>Applied position</h4>
              <div className="modal-detail-grid">
                <Detail label="Job title" value={selectedApplication.jobTitle} />
                <Detail label="Company" value={selectedApplication.company} />
                <Detail label="Applied on" value={formatDate(selectedApplication.appliedAt || selectedApplication.createdAt)} />
                <Detail label="Resume filename" value={selectedApplication.resumeName} />
              </div>
            </div>

            <div className="modal-section">
              <h4>Education</h4>
              <div className="modal-detail-grid">
                <Detail label="Qualification" value={selectedApplication.qualification} />
                <Detail label="College" value={selectedApplication.college} />
                <Detail label="Passing year" value={selectedApplication.passingYear} />
                <Detail label="Specialization" value={selectedApplication.specialization} />
              </div>
            </div>

            <div className="modal-section">
              <h4>Experience & preferences</h4>
              <div className="modal-detail-grid">
                <Detail label="Experience type" value={selectedApplication.experienceType} />
                <Detail label="Experience" value={selectedApplication.experienceYears} />
                <Detail label="Previous company" value={selectedApplication.previousCompany} />
                <Detail label="Notice period" value={selectedApplication.noticePeriod} />
                <Detail label="Expected salary" value={selectedApplication.expectedSalary} />
                <Detail label="Work mode" value={selectedApplication.workMode} />
                <Detail label="Joining date" value={selectedApplication.joiningDate} />
                <Detail label="Skills" value={selectedApplication.skills} />
              </div>
            </div>

            <div className="modal-section">
              <h4>Application responses</h4>
              <Detail label="Cover letter" value={selectedApplication.coverLetter} />
              <Detail label="Why should we hire you?" value={selectedApplication.whyHire} />
              <Detail
                label="Information confirmed"
                value={
                  selectedApplication.accuracyConfirmed
                    ? "Yes"
                    : "Not confirmed"
                }
              />
            </div>

            <div className="modal-status-editor">
              <label htmlFor="modal-status">Update application status</label>
              <select
                id="modal-status"
                value={selectedApplication.status || "Pending"}
                disabled={updatingId === selectedApplication._id}
                onChange={(event) =>
                  updateStatus(selectedApplication._id, event.target.value)
                }
              >
                <option value="Pending">Pending</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
                <option value="Accepted">Accepted</option>
              </select>
              {updatingId === selectedApplication._id && (
                <span>Saving status...</span>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value, link = false }) {
  const text = value === undefined || value === null || value === ""
    ? "Not provided"
    : String(value);

  const safeUrl = link && /^https?:\/\//i.test(text);

  return (
    <div className="modal-detail">
      <span>{label}</span>
      {safeUrl ? (
        <a href={text} target="_blank" rel="noreferrer">
          {text}
        </a>
      ) : (
        <p>{text}</p>
      )}
    </div>
  );
}

export default AdminDashboard;
