
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  FileText,
  MapPin,
  CalendarDays,
  ArrowRight,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  RefreshCw,
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/applications.css";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/properties/applications/my");

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to load applications."
        );
      }

      setApplications(
        Array.isArray(response.data.applications)
          ? response.data.applications
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while loading applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getDisplayStatus = (status) => {
    if (status === "Accepted") return "Approved";
    return status || "Pending";
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const propertyName = application.property_title || "";
      const city = application.property_city || "";
      const state = application.property_state || "";

      const searchValue = searchTerm.toLowerCase();

      const matchesSearch =
        propertyName.toLowerCase().includes(searchValue) ||
        city.toLowerCase().includes(searchValue) ||
        state.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        getDisplayStatus(application.status) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const approvedCount = applications.filter(
    (app) => getDisplayStatus(app.status) === "Approved"
  ).length;

  const pendingCount = applications.filter(
    (app) => getDisplayStatus(app.status) === "Pending"
  ).length;

  const rejectedCount = applications.filter(
    (app) => getDisplayStatus(app.status) === "Rejected"
  ).length;

  const getStatusIcon = (status) => {
    switch (getDisplayStatus(status)) {
      case "Approved":
        return <CheckCircle size={15} />;
      case "Rejected":
        return <XCircle size={15} />;
      default:
        return <Clock size={15} />;
    }
  };

  const getStatusClass = (status) => {
    return getDisplayStatus(status).toLowerCase();
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
  };

  return (
    <main className="applications-page">
      <div className="applications-container">
        <div className="applications-heading">
          <div>
            <span className="applications-eyebrow">TENANT PORTAL</span>
            <h1>My Applications</h1>
            <p>Track and manage your property applications.</p>
          </div>

          <div className="applications-heading-icon">
            <FileText size={27} />
          </div>
        </div>

        <div className="applications-stats">
          <div className="application-stat-card">
            <span>Total Applications</span>
            <strong>{applications.length}</strong>
          </div>

          <div className="application-stat-card pending-stat">
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>

          <div className="application-stat-card approved-stat">
            <span>Approved</span>
            <strong>{approvedCount}</strong>
          </div>

          <div className="application-stat-card rejected-stat">
            <span>Rejected</span>
            <strong>{rejectedCount}</strong>
          </div>
        </div>

        <section className="applications-list-section">
          <div className="applications-list-heading">
            <div>
              <h2>Application History</h2>
              <p>View the current status of your applications.</p>
            </div>

            <span className="applications-count">
              {filteredApplications.length} Results
            </span>
          </div>

          <div className="applications-toolbar">
            <div className="applications-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search property or location..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <div className="applications-filter">
              <Filter size={17} />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="applications-loading">
              <div className="applications-spinner"></div>
              <p>Loading your applications...</p>
            </div>
          ) : error ? (
            <div className="applications-error">
              <FileText size={35} />
              <h3>Unable to load applications</h3>
              <p>{error}</p>
              <button type="button" onClick={fetchApplications}>
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          ) : (
            <div className="applications-list">
              {filteredApplications.length > 0 ? (
                filteredApplications.map((application) => (
                  <article className="application-card" key={application.id}>
                    <div className="application-property-icon">
                      <FileText size={25} />
                    </div>

                    <div className="application-card-main">
                      <div className="application-title-row">
                        <h3>
                          {application.property_title || "Property Listing"}
                        </h3>

                        <span
                          className={`application-status ${getStatusClass(
                            application.status
                          )}`}
                        >
                          {getStatusIcon(application.status)}
                          {getDisplayStatus(application.status)}
                        </span>
                      </div>

                      <div className="application-property-details">
                        <span>
                          <MapPin size={14} />
                          {[application.property_city, application.property_state]
                            .filter(Boolean)
                            .join(", ") || "Location unavailable"}
                        </span>

                        <span>
                          <CalendarDays size={14} />
                          Applied: {formatDate(application.created_at)}
                        </span>
                      </div>

                      <div className="application-card-footer">
                        <strong>
                          {application.property_rent !== null &&
                          application.property_rent !== undefined
                            ? `₹${Number(
                                application.property_rent
                              ).toLocaleString("en-IN")}`
                            : "Rent unavailable"}
                          {application.property_rent !== null &&
                            application.property_rent !== undefined && (
                              <small>/month</small>
                            )}
                        </strong>

                        <Link
                          to={`/tenant/applications/${application.id}`}
                        >
                          View Details <ArrowRight size={15} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="applications-empty-state">
                  <FileText size={38} />
                  <h3>
                    {applications.length === 0
                      ? "No applications yet"
                      : "No applications found"}
                  </h3>
                  <p>
                    {applications.length === 0
                      ? "When you apply for a property, your applications will appear here."
                      : "Try changing your search or status filter to find an application."}
                  </p>

                  {applications.length > 0 && (
                    <button type="button" onClick={clearFilters}>
                      Clear Filters
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Applications;
