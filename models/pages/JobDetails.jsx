
import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import "./JobDetails.css";
import "../App.css";

const API_BASE = `${import.meta.env.VITE_API_URL}/api`;

function cleanText(value = "") {
  return String(value)
    .replace(/^#{1,6}\s*/gm, "")
    .trim();
}

const initialApplicant = {
  name: "",
  email: "",
  phone: "",
  city: "",
  linkedin: "",
  qualification: "",
  college: "",
  passingYear: "",
  specialization: "",
  experienceType: "Fresher",
  experienceYears: "",
  previousCompany: "",
  skills: "",
  noticePeriod: "",
  expectedSalary: "",
  workMode: "Any",
  joiningDate: "",
  portfolio: "",
  coverLetter: "",
  whyHire: "",
  accuracyConfirmed: false,
};

function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [applicant, setApplicant] = useState(initialApplicant);
  const [resume, setResume] = useState(null);
  const [resumeError, setResumeError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchJob() {
      if (!id) {
        setError("Job ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setJob(null);

        const response = await fetch(
          `${API_BASE}/jobs/${id}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Job not found.");
        }

        if (!data || !data._id) {
          throw new Error("Invalid job data received.");
        }

        setJob(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load job details.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchJob();

    return () => controller.abort();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setApplicant((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0] || null;

    setMessage("");
    setResumeError("");

    if (!file) {
      setResume(null);
      return;
    }

    const allowedExtensions = /\.(pdf|doc|docx)$/i;
    const maxSize = 5 * 1024 * 1024;

    if (!allowedExtensions.test(file.name)) {
      setResume(null);
      e.target.value = "";
      setResumeError("Please upload a PDF, DOC, or DOCX file.");
      return;
    }

    if (file.size > maxSize) {
      setResume(null);
      e.target.value = "";
      setResumeError("Resume size must be 5 MB or less.");
      return;
    }

    setResume(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!job?._id) {
      setMessage("Job details are unavailable.");
      return;
    }

    if (
      !applicant.name.trim() ||
      !applicant.email.trim() ||
      !applicant.phone.trim()
    ) {
      setMessage("Please fill in all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicant.email.trim())) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!/^[+()\-\s\d]{7,20}$/.test(applicant.phone.trim())) {
      setMessage("Please enter a valid phone number.");
      return;
    }

    if (!resume) {
      setMessage("Please select your resume.");
      return;
    }

    if (!applicant.accuracyConfirmed) {
      setMessage("Please confirm that your information is accurate.");
      return;
    }

    const applicationData = {
      jobId: job._id,
      jobTitle: job.title,
      company: job.company || "Not specified",
      name: applicant.name.trim(),
      email: applicant.email.trim().toLowerCase(),
      phone: applicant.phone.trim(),
      resumeName: resume.name,

      // Additional applicant details
      city: applicant.city.trim(),
      linkedin: applicant.linkedin.trim(),
      qualification: applicant.qualification,
      college: applicant.college.trim(),
      passingYear: applicant.passingYear,
      specialization: applicant.specialization.trim(),
      experienceType: applicant.experienceType,
      experienceYears: applicant.experienceYears,
      previousCompany: applicant.previousCompany.trim(),
      skills: applicant.skills.trim(),
      noticePeriod: applicant.noticePeriod,
      expectedSalary: applicant.expectedSalary,
      workMode: applicant.workMode,
      joiningDate: applicant.joiningDate,
      portfolio: applicant.portfolio.trim(),
      coverLetter: applicant.coverLetter.trim(),
      whyHire: applicant.whyHire.trim(),
    };

    try {
      setSubmitting(true);

      const response = await fetch(`${API_BASE}/applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(applicationData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Application submission failed."
        );
      }

      setMessage("Application submitted successfully!");
      setApplicant({ ...initialApplicant });
      setResume(null);
      setResumeError(e.target ? "" : "");
      e.target.reset();
      setShowForm(false);
    } catch (err) {
      setMessage(err.message || "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="job-details-page">
        <div className="jd-status-card">
          <div className="jd-loader" />
          <h2>Loading job details</h2>
          <p>Please wait while we fetch the job information.</p>
        </div>
      </main>
    );
  }

  if (error || !job) {
    return (
      <main className="job-details-page">
        <div className="jd-status-card">
          <div className="jd-status-icon">!</div>
          <h1>Job Not Found</h1>
          <p>{error || "This job could not be found."}</p>
          <Link className="jd-btn jd-btn-primary" to="/jobs">
            Back to Jobs
          </Link>
        </div>
      </main>
    );
  }

  const description = cleanText(
    job.description || "No job description available."
  );

  const requirements = Array.isArray(job.requirements)
    ? job.requirements
    : typeof job.requirements === "string"
      ? job.requirements.split(/\n|•/).map((item) =>
          item.replace(/^[-*]\s*/, "").trim()
        )
      : [];

  const validRequirements = requirements
    .map((item) => cleanText(item))
    .filter(Boolean);

  const jobType = job.jobType || job.type || "Not specified";

  return (
    <main className="job-details-page">
      <div className="jd-container">
        <nav className="jd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/jobs">Jobs</Link>
          <span>/</span>
          <span className="jd-current">Job Details</span>
        </nav>

        <div className="jd-layout">
          <section className="jd-main-column">
            <div className="jd-hero-card">
              <div className="jd-company-logo">
                {(job.company || "H").trim().charAt(0).toUpperCase()}
              </div>

              <div className="jd-hero-content">
                <span className="jd-eyebrow">JOB OPPORTUNITY</span>
                <h1>{job.title || "Untitled Job"}</h1>

                <p className="jd-company-name">
                  {job.company || "Company not specified"}
                </p>

                <div className="jd-meta-list">
                  <span>
                    <span className="jd-meta-icon">⌖</span>
                    {job.location || "Location not specified"}
                  </span>

                  <span>
                    <span className="jd-meta-icon">◷</span>
                    {jobType}
                  </span>
                </div>

                <div className="jd-badges">
                  <span className="jd-badge jd-badge-blue">
                    {jobType}
                  </span>

                  {job.location?.toLowerCase().includes("remote") && (
                    <span className="jd-badge jd-badge-green">
                      Remote
                    </span>
                  )}
                </div>
              </div>
            </div>

            <section className="jd-content-card">
              <div className="jd-section-heading">
                <span className="jd-heading-mark" />
                <h2>About This Job</h2>
              </div>

              <div className="jd-description">
                {description.split(/\n+/).filter(Boolean).map(
                  (paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  )
                )}
              </div>

              <div className="jd-section-heading jd-requirements-heading">
                <span className="jd-heading-mark" />
                <h2>Requirements & Qualifications</h2>
              </div>

              {validRequirements.length > 0 ? (
                <ul className="jd-requirements-list">
                  {validRequirements.map((item, index) => (
                    <li key={index}>
                      <span className="jd-check">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="jd-muted">
                  No specific requirements have been provided.
                </p>
              )}
            </section>
          </section>

          <aside className="jd-sidebar">
            <section className="jd-salary-card">
              <span className="jd-sidebar-label">
                SALARY / COMPENSATION
              </span>

              <h2>{job.salary || "Not specified"}</h2>
              <p>Compensation as listed by the employer</p>

              <div className="jd-sidebar-divider" />

              <div className="jd-detail-row">
                <span>Job type</span>
                <strong>{jobType}</strong>
              </div>

              <div className="jd-detail-row">
                <span>Location</span>
                <strong>{job.location || "Not specified"}</strong>
              </div>

              <button
                type="button"
                className="jd-btn jd-btn-primary jd-apply-button"
                onClick={() => {
                  setShowForm((prev) => !prev);
                  setMessage("");
                }}
              >
                {showForm ? "Cancel Application" : "Apply for This Job"}
                <span aria-hidden="true">→</span>
              </button>

              <p className="jd-privacy-note">
                Check your details before submitting your application.
              </p>
            </section>

            <section className="jd-help-card">
              <div className="jd-help-icon">i</div>
              <div>
                <h3>Ready to apply?</h3>
                <p>
                  Complete the application form with your details and resume.
                </p>
              </div>
            </section>
          </aside>
        </div>

        {message && (
          <div
            className={`jd-message ${
              message.toLowerCase().includes("success")
                ? "jd-message-success"
                : "jd-message-error"
            }`}
            role="status"
            aria-live="polite"
          >
            {message}
          </div>
        )}

        {showForm && (
          <section className="jd-application-card" id="application-form">
            <div className="jd-application-header">
              <div>
                <span className="jd-eyebrow">APPLICATION FORM</span>
                <h2>Apply for {job.title}</h2>
                <p>
                  Complete your profile so the employer can review your
                  application.
                </p>
              </div>

              <button
                type="button"
                className="jd-close-button"
                aria-label="Close application form"
                onClick={() => {
                  setShowForm(false);
                  setMessage("");
                }}
              >
                ×
              </button>
            </div>

            <form className="jd-form" onSubmit={handleSubmit}>
              <div className="jd-form-section">
                <h3>01. Personal Information</h3>
                <p>Your contact details for recruitment communication.</p>

                <div className="jd-form-grid">
                  <div className="jd-field">
                    <label htmlFor="applicant-name">Full Name *</label>
                    <input
                      id="applicant-name"
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={applicant.name}
                      onChange={handleChange}
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-email">Email Address *</label>
                    <input
                      id="applicant-email"
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={applicant.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-phone">Phone Number *</label>
                    <input
                      id="applicant-phone"
                      type="tel"
                      name="phone"
                      placeholder="Enter phone number"
                      value={applicant.phone}
                      onChange={handleChange}
                      autoComplete="tel"
                      required
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-city">Current City</label>
                    <input
                      id="applicant-city"
                      name="city"
                      placeholder="e.g. Patna"
                      value={applicant.city}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-linkedin">LinkedIn Profile</label>
                    <input
                      id="applicant-linkedin"
                      type="url"
                      name="linkedin"
                      placeholder="https://linkedin.com/in/..."
                      value={applicant.linkedin}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-portfolio">
                      Portfolio / GitHub URL
                    </label>
                    <input
                      id="applicant-portfolio"
                      type="url"
                      name="portfolio"
                      placeholder="https://github.com/..."
                      value={applicant.portfolio}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="jd-form-section">
                <h3>02. Education</h3>
                <p>Share your latest educational qualifications.</p>

                <div className="jd-form-grid">
                  <div className="jd-field">
                    <label htmlFor="applicant-qualification">
                      Highest Qualification
                    </label>
                    <select
                      id="applicant-qualification"
                      name="qualification"
                      value={applicant.qualification}
                      onChange={handleChange}
                    >
                      <option value="">Select qualification</option>
                      <option value="10th">10th Pass</option>
                      <option value="12th">12th Pass</option>
                      <option value="Diploma">Diploma</option>
                      <option value="BCA">BCA</option>
                      <option value="BBA">BBA</option>
                      <option value="B.Tech">B.Tech</option>
                      <option value="B.Sc">B.Sc</option>
                      <option value="B.Com">B.Com</option>
                      <option value="BA">BA</option>
                      <option value="MCA">MCA</option>
                      <option value="MBA">MBA</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-college">
                      College / University
                    </label>
                    <input
                      id="applicant-college"
                      name="college"
                      placeholder="Enter institution name"
                      value={applicant.college}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-passing-year">
                      Passing Year
                    </label>
                    <input
                      id="applicant-passing-year"
                      type="number"
                      name="passingYear"
                      min="1950"
                      max="2100"
                      placeholder="e.g. 2027"
                      value={applicant.passingYear}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-specialization">
                      Specialization / Course
                    </label>
                    <input
                      id="applicant-specialization"
                      name="specialization"
                      placeholder="e.g. Computer Applications"
                      value={applicant.specialization}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="jd-form-section">
                <h3>03. Experience & Skills</h3>
                <p>Tell the employer about your experience and abilities.</p>

                <div className="jd-form-grid">
                  <div className="jd-field">
                    <label htmlFor="applicant-experience-type">
                      Experience Type *
                    </label>
                    <select
                      id="applicant-experience-type"
                      name="experienceType"
                      value={applicant.experienceType}
                      onChange={handleChange}
                      required
                    >
                      <option value="Fresher">Fresher</option>
                      <option value="Internship">Internship</option>
                      <option value="Experienced">Experienced</option>
                    </select>
                  </div>

                  {applicant.experienceType !== "Fresher" && (
                    <>
                      <div className="jd-field">
                        <label htmlFor="applicant-experience-years">
                          Experience Duration
                        </label>
                        <select
                          id="applicant-experience-years"
                          name="experienceYears"
                          value={applicant.experienceYears}
                          onChange={handleChange}
                        >
                          <option value="">Select duration</option>
                          <option value="Less than 1 year">
                            Less than 1 year
                          </option>
                          <option value="1-2 years">1–2 years</option>
                          <option value="3-5 years">3–5 years</option>
                          <option value="5+ years">5+ years</option>
                        </select>
                      </div>

                      <div className="jd-field">
                        <label htmlFor="applicant-previous-company">
                          Current / Previous Company
                        </label>
                        <input
                          id="applicant-previous-company"
                          name="previousCompany"
                          placeholder="Enter company name"
                          value={applicant.previousCompany}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="jd-field">
                        <label htmlFor="applicant-notice-period">
                          Notice Period
                        </label>
                        <select
                          id="applicant-notice-period"
                          name="noticePeriod"
                          value={applicant.noticePeriod}
                          onChange={handleChange}
                        >
                          <option value="">Select notice period</option>
                          <option value="Immediate">Immediate</option>
                          <option value="15 days">15 days</option>
                          <option value="30 days">30 days</option>
                          <option value="60 days">60 days</option>
                          <option value="90 days">90 days</option>
                        </select>
                      </div>
                    </>
                  )}

                  <div className="jd-field jd-field-full">
                    <label htmlFor="applicant-skills">Key Skills</label>
                    <textarea
                      id="applicant-skills"
                      name="skills"
                      rows="3"
                      placeholder="e.g. MS Excel, HTML, CSS, JavaScript, communication"
                      value={applicant.skills}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="jd-form-section">
                <h3>04. Job Preferences</h3>
                <p>Help the employer understand your availability.</p>

                <div className="jd-form-grid">
                  <div className="jd-field">
                    <label htmlFor="applicant-expected-salary">
                      Expected Salary
                    </label>
                    <input
                      id="applicant-expected-salary"
                      name="expectedSalary"
                      placeholder="e.g. ₹15,000 per month"
                      value={applicant.expectedSalary}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-work-mode">Work Preference</label>
                    <select
                      id="applicant-work-mode"
                      name="workMode"
                      value={applicant.workMode}
                      onChange={handleChange}
                    >
                      <option value="Any">Any</option>
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="On-site">On-site</option>
                    </select>
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-joining-date">
                      Available Joining Date
                    </label>
                    <input
                      id="applicant-joining-date"
                      type="date"
                      name="joiningDate"
                      value={applicant.joiningDate}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="jd-field">
                    <label htmlFor="applicant-resume">Upload Resume *</label>
                    <input
                      id="applicant-resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeChange}
                      required
                    />
                    <span className="jd-field-hint">
                      PDF, DOC, or DOCX. Maximum size: 5 MB.
                    </span>
                    {resume && (
                      <span className="jd-field-hint">
                        Selected: {resume.name}
                      </span>
                    )}
                    {resumeError && (
                      <span className="jd-field-error">{resumeError}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="jd-form-section">
                <h3>05. Additional Information</h3>
                <p>Share anything else relevant to your application.</p>

                <div className="jd-form-grid">
                  <div className="jd-field jd-field-full">
                    <label htmlFor="applicant-cover-letter">
                      Cover Letter (Optional)
                    </label>
                    <textarea
                      id="applicant-cover-letter"
                      name="coverLetter"
                      rows="4"
                      placeholder="Introduce yourself and explain your interest in this role."
                      value={applicant.coverLetter}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="jd-field jd-field-full">
                    <label htmlFor="applicant-why-hire">
                      Why Should We Hire You?
                    </label>
                    <textarea
                      id="applicant-why-hire"
                      name="whyHire"
                      rows="4"
                      placeholder="Describe your strengths and why you are suitable for this job."
                      value={applicant.whyHire}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="jd-confirmation">
                <label htmlFor="applicant-accuracy">
                  <input
                    id="applicant-accuracy"
                    type="checkbox"
                    name="accuracyConfirmed"
                    checked={applicant.accuracyConfirmed}
                    onChange={handleChange}
                    required
                  />
                  <span>
                    I confirm that the information provided is accurate to the
                    best of my knowledge. *
                  </span>
                </label>
              </div>

              <div className="jd-form-actions">
                <button
                  type="button"
                  className="jd-btn jd-btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setMessage("");
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="jd-btn jd-btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </section>
        )}

        <div className="jd-back-row">
          <Link to="/jobs" className="jd-back-link">
            ← Back to All Jobs
          </Link>
        </div>
      </div>
    </main>
  );
}

export default JobDetails;
