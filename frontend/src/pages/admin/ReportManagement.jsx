
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  Eye,
  Flag,
  Clock,
  CheckCircle,
  AlertTriangle,
  MessageSquare,
  XCircle
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/ReportManagement.css";

const statusOptions = [
  "Pending",
  "In Review",
  "Resolved",
  "Dismissed"
];

const categoryOptions = [
  "Fake Listing",
  "Misleading Information",
  "Inappropriate Behaviour",
  "Spam"
];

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

function displayStatus(status) {
  return status === "In Review" ? "Under Review" : status;
}

function mapReport(report) {
  return {
    id: report.id,
    reporter: report.reporter?.full_name || "Unknown User",
    reporterEmail: report.reporter?.email || "Not available",
    reportedUser: report.reported_user?.full_name || "Not available",
    reportedUserEmail: report.reported_user?.email || "Not available",
    property: report.property?.title || "Not associated with a property",
    propertyLocation: [
      report.property?.address,
      report.property?.city,
      report.property?.state
    ].filter(Boolean).join(", "),
    category: report.report_type || "Uncategorized",
    subject: report.subject || "No subject",
    description: report.description || "No description provided.",
    date: formatDate(report.created_at),
    status: report.status || "Pending",
    priority: report.priority || "Medium",
    adminNotes: report.admin_notes || ""
  };
}

function ReportManagement() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/reports/admin", {
        signal
      });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to fetch reports."
        );
      }

      const reportList = response.data.reports;

      if (!Array.isArray(reportList)) {
        throw new Error("Invalid reports response from server.");
      }

      setReports(reportList.map(mapReport));
    } catch (requestError) {
      if (requestError.code === "ERR_CANCELED") return;

      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to load reports."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchReports(controller.signal);

    return () => controller.abort();
  }, [fetchReports]);

  const pendingCount = reports.filter(
    (report) => report.status === "Pending"
  ).length;

  const reviewCount = reports.filter(
    (report) => report.status === "In Review"
  ).length;

  const resolvedCount = reports.filter(
    (report) => report.status === "Resolved"
  ).length;

  const filteredReports = reports.filter((report) => {
    const searchValue = searchTerm.toLowerCase();

    const searchMatch = [
      report.reporter,
      report.reporterEmail,
      report.reportedUser,
      report.reportedUserEmail,
      report.property,
      report.category,
      report.subject
    ].some((value) => value.toLowerCase().includes(searchValue));

    const statusMatch =
      statusFilter === "All" || report.status === statusFilter;

    const categoryMatch =
      categoryFilter === "All" || report.category === categoryFilter;

    return searchMatch && statusMatch && categoryMatch;
  });

  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      setError("");

      const response = await api.put(
        `/api/reports/admin/${id}`,
        {
          status: newStatus
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to update report status."
        );
      }

      setReports((previousReports) =>
        previousReports.map((report) =>
          report.id === id
            ? { ...report, status: newStatus }
            : report
        )
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to update report status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="report-management-layout">
      <div className="report-management-main">
        <div className="report-page-header">
          <div>
            <span className="report-page-label">ADMINISTRATION</span>
            <h1>Report Management</h1>
            <p>Monitor, review and manage reports submitted by users.</p>
          </div>

          <div className="report-header-icon">
            <Flag size={25} />
          </div>
        </div>

        <div className="report-stats-grid">
          <div className="report-stat-card">
            <div className="report-stat-icon total">
              <MessageSquare size={21} />
            </div>
            <div>
              <p>Total Reports</p>
              <h2>{reports.length}</h2>
            </div>
          </div>

          <div className="report-stat-card">
            <div className="report-stat-icon pending">
              <Clock size={21} />
            </div>
            <div>
              <p>Pending</p>
              <h2>{pendingCount}</h2>
            </div>
          </div>

          <div className="report-stat-card">
            <div className="report-stat-icon reviewing">
              <AlertTriangle size={21} />
            </div>
            <div>
              <p>Under Review</p>
              <h2>{reviewCount}</h2>
            </div>
          </div>

          <div className="report-stat-card">
            <div className="report-stat-icon resolved">
              <CheckCircle size={21} />
            </div>
            <div>
              <p>Resolved</p>
              <h2>{resolvedCount}</h2>
            </div>
          </div>
        </div>

        <section className="report-table-section">
          <div className="report-table-header">
            <div>
              <h2>All Reports</h2>
              <p>Review reports submitted by Roomie users.</p>
            </div>
          </div>

          <div className="report-filter-bar">
            <div className="report-search-box">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search reports, users or properties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search reports"
              />
            </div>

            <div className="report-select-box">
              <Filter size={17} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Review">Under Review</option>
                <option value="Resolved">Resolved</option>
                <option value="Dismissed">Dismissed</option>
              </select>
            </div>

            <div className="report-select-box">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">All Categories</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="report-empty-state">
              <XCircle size={25} />
              <p>{error}</p>
              <button
                type="button"
                onClick={() => fetchReports()}
                disabled={loading}
              >
                Try Again
              </button>
            </div>
          )}

          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>REPORTER</th>
                  <th>REPORTED USER</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {!loading && !error && filteredReports.length > 0 ? (
                  filteredReports.map((report) => (
                    <tr key={report.id}>
                      <td>
                        <div className="report-user-cell">
                          <div className="report-avatar">
                            {report.reporter.charAt(0).toUpperCase()}
                          </div>
                          <span>{report.reporter}</span>
                        </div>
                      </td>

                      <td>{report.reportedUser}</td>

                      <td>
                        <span className="report-category">
                          {report.category}
                        </span>
                      </td>

                      <td>{report.date}</td>

                      <td>
                        <span
                          className={`report-priority ${report.priority.toLowerCase()}`}
                        >
                          {report.priority}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`report-status ${report.status.toLowerCase().replace(" ", "-")}`}
                        >
                          {displayStatus(report.status)}
                        </span>
                      </td>

                      <td>
                        <div className="report-action-buttons">
                          <button
                            type="button"
                            className="report-view-button"
                            title="View Report"
                            aria-label={`View report from ${report.reporter}`}
                            onClick={() =>
                              navigate(`/admin/reports/${report.id}`)
                            }
                          >
                            <Eye size={17} />
                          </button>

                          <select
                            className="report-quick-status"
                            value={report.status}
                            onChange={(e) =>
                              handleStatusChange(report.id, e.target.value)
                            }
                            disabled={updatingId === report.id}
                            title="Change Status"
                            aria-label={`Change status for report ${report.id}`}
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {displayStatus(status)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : null}
              </tbody>
            </table>

            {loading && (
              <div className="report-empty-state">
                <p>Loading reports...</p>
              </div>
            )}

            {!loading && !error && filteredReports.length === 0 && (
              <div className="report-empty-state">
                <MessageSquare size={30} />
                <p>No reports found.</p>
              </div>
            )}
          </div>

          <div className="report-table-footer">
            Showing {filteredReports.length} of {reports.length} reports
          </div>
        </section>
      </div>
    </div>
  );
}

export default ReportManagement;
