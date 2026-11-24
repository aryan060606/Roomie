
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../../services/api";
import "../../styles/create-report.css";

function CreateReport() {
  const location = useLocation();

  const reportedUserId = location.state?.reportedUserId;
  const reportedUserName = location.state?.reportedUserName;
  const propertyId = location.state?.propertyId;
  const propertyName = location.state?.propertyName;

  const validUserTarget =
    Number.isInteger(Number(reportedUserId)) &&
    Number(reportedUserId) > 0;

  const validPropertyTarget =
    Number.isInteger(Number(propertyId)) &&
    Number(propertyId) > 0;

  const hasValidTarget =
    validUserTarget !== validPropertyTarget;

  const targetName = validUserTarget
    ? reportedUserName || `User #${reportedUserId}`
    : validPropertyTarget
      ? propertyName || `Property #${propertyId}`
      : "";

  const targetType = validUserTarget ? "User" : "Property";

  const [formData, setFormData] = useState({
    reportType: "",
    subject: "",
    description: ""
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ""
    }));

    setSubmitted(false);
    setApiError("");
    setSuccessMessage("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!hasValidTarget) {
      newErrors.target =
        "Please open the report form from a Property Details or Roommate Profile page.";
    }

    if (!formData.reportType) {
      newErrors.reportType = "Please select a report category.";
    }

    if (!formData.subject.trim()) {
      newErrors.subject = "Please enter a subject.";
    } else if (formData.subject.trim().length > 200) {
      newErrors.subject = "Subject cannot exceed 200 characters.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Please describe the issue.";
    } else if (formData.description.trim().length < 20) {
      newErrors.description =
        "Description must contain at least 20 characters.";
    } else if (formData.description.trim().length > 5000) {
      newErrors.description =
        "Description cannot exceed 5000 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting || !validateForm()) {
      return;
    }

    setSubmitting(true);
    setApiError("");
    setSuccessMessage("");
    setSubmitted(false);

    const payload = {
      report_type: formData.reportType,
      subject: formData.subject.trim(),
      description: formData.description.trim()
    };

    if (validUserTarget) {
      payload.reported_user_id = Number(reportedUserId);
    } else if (validPropertyTarget) {
      payload.property_id = Number(propertyId);
    }

    try {
      const response = await api.post("/api/reports/", payload);

      setSubmitted(true);
      setSuccessMessage(
        response.data?.message || "Your report has been submitted successfully."
      );

      setFormData({
        reportType: "",
        subject: "",
        description: ""
      });

      setErrors({});
    } catch (requestError) {
      setApiError(
        requestError.response?.data?.message ||
          "Unable to submit your report. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="create-report-page">
      <div className="create-report-container">
        <div className="create-report-heading">
          <div>
            <span className="report-eyebrow">HELP & SAFETY</span>
            <h1>Report an Issue</h1>
            <p>
              Let us know if you experience suspicious activity or encounter
              a problem on Roomie.
            </p>
          </div>

          <Link to="/tenant/dashboard" className="report-back-link">
            Back to Dashboard
          </Link>
        </div>

        {submitted && (
          <div className="report-success-message" role="status">
            <strong>Report submitted successfully!</strong>
            <p>{successMessage}</p>
          </div>
        )}

        {apiError && (
          <div className="report-error-message" role="alert">
            {apiError}
          </div>
        )}

        <form className="create-report-form" onSubmit={handleSubmit}>
          <div className="report-form-intro">
            <h2>Report Details</h2>
            <p>Fields marked with * are required.</p>
          </div>

          <div className="report-target-summary">
            <span className="report-target-label">
              Reporting {hasValidTarget ? targetType : "Target"}
            </span>

            {hasValidTarget ? (
              <strong className="report-target-name">
                {targetName}
              </strong>
            ) : (
              <p>
                No report target was received. Open this form from a property
                details page or roommate profile to continue.
              </p>
            )}
          </div>

          {errors.target && (
            <span className="report-error">{errors.target}</span>
          )}

          <div className="report-form-group">
            <label htmlFor="reportType">Report Category *</label>
            <select
              id="reportType"
              name="reportType"
              value={formData.reportType}
              onChange={handleChange}
              disabled={!hasValidTarget || submitting}
            >
              <option value="">Select a category</option>
              <option value="suspicious-user">Suspicious User</option>
              <option value="fake-listing">Fake or Misleading Listing</option>
              <option value="harassment">
                Harassment or Inappropriate Behaviour
              </option>
              <option value="scam">Scam or Fraud</option>
              <option value="technical">Technical Issue</option>
              <option value="other">Other</option>
            </select>
            {errors.reportType && (
              <span className="report-error">{errors.reportType}</span>
            )}
          </div>

          <div className="report-form-group">
            <label htmlFor="subject">Subject *</label>
            <input
              id="subject"
              name="subject"
              type="text"
              maxLength={200}
              placeholder="Briefly describe your concern"
              value={formData.subject}
              onChange={handleChange}
              disabled={!hasValidTarget || submitting}
            />
            {errors.subject && (
              <span className="report-error">{errors.subject}</span>
            )}
          </div>

          <div className="report-form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              rows="6"
              maxLength={5000}
              placeholder="Provide details about what happened..."
              value={formData.description}
              onChange={handleChange}
              disabled={!hasValidTarget || submitting}
            />
            <div className="report-field-hint">
              Minimum 20 characters. Maximum 5000 characters.
            </div>
            {errors.description && (
              <span className="report-error">{errors.description}</span>
            )}
          </div>

          <div className="report-safety-note">
            <strong>Safety reminder</strong>
            <p>
              If you are in immediate danger, contact your local emergency
              services. Do not rely on this form for urgent assistance.
            </p>
          </div>

          <div className="report-form-actions">
            <Link to="/tenant/dashboard" className="report-cancel-button">
              Cancel
            </Link>
            <button
              type="submit"
              className="report-submit-button"
              disabled={!hasValidTarget || submitting}
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default CreateReport;
