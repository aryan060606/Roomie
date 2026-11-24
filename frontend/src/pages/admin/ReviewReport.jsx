import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Building2,
  Calendar,
  Flag,
  AlertTriangle,
  CheckCircle,
  Clock,
  Shield,
  FileText,
  Save
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/ReviewReport.css";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function ReviewReport() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [status, setStatus] = useState("Pending");
  const [priority, setPriority] = useState("Medium");
  const [adminNotes, setAdminNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchReport = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/api/reports/admin/${id}`,
          { signal: controller.signal }
        );

        if (!response.data?.success || !response.data?.report) {
          throw new Error(
            response.data?.message || "Unable to fetch report details."
          );
        }

        const reportData = response.data.report;

        setReport(reportData);
        setStatus(reportData.status || "Pending");
        setPriority(reportData.priority || "Medium");
        setAdminNotes(reportData.admin_notes || "");
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }

        setError(
          err.response?.data?.message ||
          err.message ||
          "Failed to load report details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => controller.abort();
  }, [id]);

  const updateReport = async (updates) => {
    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const response = await api.put(
        `/api/reports/admin/${id}`,
        updates
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to update report."
        );
      }

      setReport((previousReport) => ({
        ...previousReport,
        ...updates
      }));

      if (updates.status !== undefined) {
        setStatus(updates.status);
      }

      if (updates.priority !== undefined) {
        setPriority(updates.priority);
      }

      if (updates.admin_notes !== undefined) {
        setAdminNotes(updates.admin_notes || "");
      }

      setSuccessMessage(
        response.data.message || "Report updated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to update report."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveChanges = () => {
    updateReport({
      status,
      priority,
      admin_notes: adminNotes
    });
  };

  const handleStatusUpdate = (newStatus) => {
    setStatus(newStatus);
    updateReport({ status: newStatus });
  };

  if (loading) {
    return (
      <div className="review-report-layout">
        <div className="review-report-main">
          <p>Loading report details...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="review-report-layout">
        <div className="review-report-main">
          <div className="review-report-not-found">
            <FileText size={42} />
            <h2>Report Not Found</h2>
            <p>{error || "The report you are looking for does not exist."}</p>
            <button
              type="button"
              onClick={() => navigate("/admin/reports")}
            >
              <ArrowLeft size={17} />
              Back to Reports
            </button>
          </div>
        </div>
      </div>
    );
  }

  const reporterName = report.reporter?.full_name || "Not available";
  const reportedUserName =
    report.reported_user?.full_name || "Not available";
  const propertyName = report.property?.title || "Not available";

  const displayStatus =
    report.status === "In Review" ? "In Review" : report.status;

  return (
    <div className="review-report-layout">
      <div className="review-report-main">
        <button
          type="button"
          className="review-back-button"
          onClick={() => navigate("/admin/reports")}
        >
          <ArrowLeft size={18} />
          Back to Reports
        </button>

        <div className="review-report-header">
          <div>
            <span className="review-report-label">ADMINISTRATION</span>
            <h1>Review Report</h1>
            <p>Review the submitted complaint and take appropriate action.</p>
          </div>

          <div className="review-report-id">
            <span>REPORT ID</span>
            <h3>#{report.id}</h3>
          </div>
        </div>

        {error && (
          <div className="review-status-note" role="alert">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="review-status-note" role="status">
            <CheckCircle size={16} />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="review-report-summary">
          <div className="review-summary-card">
            <div className="review-summary-icon">
              <Flag size={21} />
            </div>
            <div>
              <span>Category</span>
              <h3>{report.report_type || "Not available"}</h3>
            </div>
          </div>

          <div className="review-summary-card">
            <div className="review-summary-icon priority-icon">
              <AlertTriangle size={21} />
            </div>
            <div>
              <span>Priority</span>
              <h3>{priority}</h3>
            </div>
          </div>

          <div className="review-summary-card">
            <div className="review-summary-icon status-icon">
              <Clock size={21} />
            </div>
            <div>
              <span>Status</span>
              <h3>{displayStatus}</h3>
            </div>
          </div>
        </div>

        <div className="review-report-content">
          <section className="review-detail-card">
            <div className="review-section-heading">
              <FileText size={21} />
              <h2>Report Information</h2>
            </div>

            <div className="review-description-box">
              <span>Subject</span>
              <p>{report.subject || "Not available"}</p>

              <span>Report Description</span>
              <p>{report.description || "Not available"}</p>
            </div>

            <div className="review-information-grid">
              <div className="review-information-item">
                <Calendar size={19} />
                <div>
                  <span>Reported On</span>
                  <h4>{formatDate(report.created_at)}</h4>
                </div>
              </div>

              <div className="review-information-item">
                <Flag size={19} />
                <div>
                  <span>Report Category</span>
                  <h4>{report.report_type || "Not available"}</h4>
                </div>
              </div>

              <div className="review-information-item">
                <AlertTriangle size={19} />
                <div>
                  <span>Priority Level</span>
                  <h4>{priority}</h4>
                </div>
              </div>
            </div>
          </section>

          <section className="review-detail-card">
            <div className="review-section-heading">
              <User size={21} />
              <h2>People Involved</h2>
            </div>

            <div className="review-person-card">
              <div className="review-person-avatar">
                {reporterName !== "Not available"
                  ? reporterName.charAt(0).toUpperCase()
                  : "?"}
              </div>
              <div>
                <span>Reported By</span>
                <h4>{reporterName}</h4>
                <p>{report.reporter?.email || "Email not available"}</p>
              </div>
            </div>

            <div className="review-person-card">
              <div className="review-person-avatar reported-avatar">
                {reportedUserName !== "Not available"
                  ? reportedUserName.charAt(0).toUpperCase()
                  : "?"}
              </div>
              <div>
                <span>Reported User</span>
                <h4>{reportedUserName}</h4>
                <p>
                  {report.reported_user?.email || "Email not available"}
                </p>
              </div>
            </div>
          </section>

          <section className="review-detail-card">
            <div className="review-section-heading">
              <Building2 size={21} />
              <h2>Related Property</h2>
            </div>

            <div className="review-property-info">
              <Building2 size={25} />
              <div>
                <span>Property Name</span>
                <h4>{propertyName}</h4>
                <p>
                  {report.property
                    ? [
                        report.property.address,
                        report.property.city,
                        report.property.state
                      ]
                        .filter(Boolean)
                        .join(", ") || "Address not available"
                    : "No related property"}
                </p>
              </div>
            </div>
          </section>

          <section className="review-action-card">
            <div className="review-section-heading">
              <Shield size={21} />
              <h2>Admin Actions</h2>
            </div>

            <p>Update the report status, priority and admin notes.</p>

            <div className="review-status-actions">
              <button
                type="button"
                className="review-under-button"
                onClick={() => handleStatusUpdate("In Review")}
                disabled={saving || status === "In Review"}
              >
                <Clock size={17} />
                Mark In Review
              </button>

              <button
                type="button"
                className="review-resolve-button"
                onClick={() => handleStatusUpdate("Resolved")}
                disabled={saving || status === "Resolved"}
              >
                <CheckCircle size={17} />
                Resolve Report
              </button>

              <button
                type="button"
                className="review-pending-button"
                onClick={() => handleStatusUpdate("Pending")}
                disabled={saving || status === "Pending"}
              >
                <Flag size={17} />
                Mark Pending
              </button>
            </div>

            <div className="review-admin-fields">
              <div>
                <label htmlFor="report-priority">Priority</label>
                <select
                  id="report-priority"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  disabled={saving}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label htmlFor="report-status">Report Status</label>
                <select
                  id="report-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  disabled={saving}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Review">In Review</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Dismissed">Dismissed</option>
                </select>
              </div>

              <div>
                <label htmlFor="report-admin-notes">Admin Notes</label>
                <textarea
                  id="report-admin-notes"
                  value={adminNotes}
                  onChange={(event) => setAdminNotes(event.target.value)}
                  placeholder="Add internal notes about this report..."
                  rows={4}
                  disabled={saving}
                />
              </div>

              <button
                type="button"
                onClick={handleSaveChanges}
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>

            <div className="review-status-note" role="status">
              <CheckCircle size={16} />
              <span>Current status: {displayStatus}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default ReviewReport;