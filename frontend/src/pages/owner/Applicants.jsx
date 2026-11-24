
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Star,
  MapPin,
  CalendarDays,
  SlidersHorizontal,
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/Applicants.css";

function Applicants() {
  const navigate = useNavigate();

  const [applicants, setApplicants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchApplicants = async () => {
      try {
        setLoading(true);
        setError("");

        const propertiesResponse = await api.get("/api/properties/");
        const properties = propertiesResponse.data?.properties || [];

        if (!Array.isArray(properties) || properties.length === 0) {
          if (isMounted) {
            setApplicants([]);
          }
          return;
        }

        const applicationResponses = await Promise.all(
          properties.map(async (property) => {
            const response = await api.get(
              `/api/properties/${property.id}/applications`
            );

            const applications = response.data?.applications || [];

            return applications.map((application) => ({
              id: application.id,
              tenantId: application.tenant_id,
              name: application.tenant_name || "Name not provided",
              email: application.tenant_email || "Email not provided",
              message: application.message || "",
              property: property.title || "Property",
              propertyId: property.id,
              location: [property.city, property.state]
                .filter(Boolean)
                .join(", ") || "Location not provided",
              rent: Number(property.rent || 0),
              appliedDate: application.created_at,
              status: application.status || "Pending",
              image: null,
              occupation: "Not provided",
            }));
          })
        );

        if (isMounted) {
          setApplicants(applicationResponses.flat());
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load applications. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchApplicants();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);

      const response = await api.put(
        `/api/properties/applications/${id}/status`,
        {
          status: newStatus,
        }
      );

      if (response.data?.success) {
        setApplicants((previousApplicants) =>
          previousApplicants.map((applicant) =>
            applicant.id === id
              ? { ...applicant, status: newStatus }
              : applicant
          )
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${newStatus.toLowerCase()} this application.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredApplicants = applicants.filter((applicant) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      applicant.name.toLowerCase().includes(search) ||
      applicant.email.toLowerCase().includes(search) ||
      applicant.property.toLowerCase().includes(search) ||
      applicant.location.toLowerCase().includes(search);

    const matchesStatus =
      selectedStatus === "All" ||
      applicant.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = applicants.filter(
    (applicant) => applicant.status === "Pending"
  ).length;

  const shortlistedCount = applicants.filter(
    (applicant) => applicant.status === "Shortlisted"
  ).length;

  const acceptedCount = applicants.filter(
    (applicant) => applicant.status === "Accepted"
  ).length;

  const rejectedCount = applicants.filter(
    (applicant) => applicant.status === "Rejected"
  ).length;

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  const formatAppliedDate = (dateValue) => {
    if (!dateValue) return "Date not available";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date not available";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  };

  return (
    <div className="applicants-main">
      <div className="applicants-header">
        <div>
          <p className="applicants-subtitle">OWNER DASHBOARD</p>
          <h1>Applicants</h1>
          <p className="applicants-description">
            Manage and review people interested in your properties.
          </p>
        </div>

        <div className="applicants-header-icon">
          <Users size={25} />
        </div>
      </div>

      <section className="applicant-stats">
        <div className="applicant-stat-card">
          <div className="stat-icon total-icon">
            <Users size={21} />
          </div>
          <div>
            <p>Total Applications</p>
            <h2>{applicants.length}</h2>
          </div>
        </div>

        <div className="applicant-stat-card">
          <div className="stat-icon pending-icon">
            <Clock size={21} />
          </div>
          <div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="applicant-stat-card">
          <div className="stat-icon shortlisted-icon">
            <Star size={21} />
          </div>
          <div>
            <p>Shortlisted</p>
            <h2>{shortlistedCount}</h2>
          </div>
        </div>

        <div className="applicant-stat-card">
          <div className="stat-icon accepted-icon">
            <CheckCircle size={21} />
          </div>
          <div>
            <p>Accepted</p>
            <h2>{acceptedCount}</h2>
          </div>
        </div>

        <div className="applicant-stat-card">
          <div className="stat-icon rejected-icon">
            <XCircle size={21} />
          </div>
          <div>
            <p>Rejected</p>
            <h2>{rejectedCount}</h2>
          </div>
        </div>
      </section>

      <section className="applicants-toolbar">
        <div className="applicant-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by applicant or property..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="applicant-filter">
          <SlidersHorizontal size={18} />

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="All">All Applications</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </section>

      <section className="applicants-list-section">
        <div className="applicants-list-heading">
          <div>
            <h2>Application Requests</h2>
            <p>Review applications and manage their status.</p>
          </div>

          <span className="applicant-count">
            {filteredApplicants.length} Results
          </span>
        </div>

        <div className="applicants-list">
          {loading ? (
            <div className="applicants-empty">
              <Users size={42} />
              <h3>Loading Applications</h3>
              <p>Please wait while we fetch your applications.</p>
            </div>
          ) : error && applicants.length === 0 ? (
            <div className="applicants-empty">
              <XCircle size={42} />
              <h3>Unable to Load Applications</h3>
              <p>{error}</p>
            </div>
          ) : filteredApplicants.length > 0 ? (
            filteredApplicants.map((applicant) => (
              <div className="applicant-card" key={applicant.id}>
                <div className="applicant-card-top">
                  <div className="applicant-person">
                    {applicant.image ? (
                      <img
                        src={applicant.image}
                        alt={applicant.name}
                        className="applicant-avatar"
                      />
                    ) : (
                      <div className="applicant-avatar applicant-avatar-placeholder">
                        {getInitials(applicant.name)}
                      </div>
                    )}

                    <div>
                      <h3>{applicant.name}</h3>
                      <p>{applicant.email}</p>
                    </div>
                  </div>

                  <span
                    className={`applicant-status ${getStatusClass(
                      applicant.status
                    )}`}
                  >
                    {applicant.status}
                  </span>
                </div>

                <div className="applicant-info">
                  <div>
                    <MapPin size={16} />
                    <span>{applicant.location}</span>
                  </div>

                  <div>
                    <CalendarDays size={16} />
                    <span>
                      Applied: {formatAppliedDate(applicant.appliedDate)}
                    </span>
                  </div>

                  <div>
                    <span className="applicant-info-label">
                      Property:
                    </span>
                    <span>{applicant.property}</span>
                  </div>

                  <div>
                    <span className="applicant-info-label">
                      Monthly Rent:
                    </span>
                    <span>
                      ₹{applicant.rent.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="applicant-card-footer">
                  <button
                    className="view-applicant-btn"
                    onClick={() =>
                      navigate(`/owner/applications/${applicant.id}`)
                    }
                  >
                    <Eye size={16} />
                    View Application
                  </button>

                  <div className="applicant-actions">
                    {applicant.status === "Pending" && (
                      <>
                        <button
                          className="accept-btn"
                          disabled={updatingId === applicant.id}
                          onClick={() =>
                            updateStatus(applicant.id, "Accepted")
                          }
                        >
                          <CheckCircle size={15} />
                          {updatingId === applicant.id
                            ? "Updating..."
                            : "Accept"}
                        </button>

                        <button
                          className="reject-btn"
                          disabled={updatingId === applicant.id}
                          onClick={() =>
                            updateStatus(applicant.id, "Rejected")
                          }
                        >
                          <XCircle size={15} />
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="applicants-empty">
              <Users size={42} />
              <h3>No applicants found</h3>
              <p>
                Try changing your search or application status filter.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Applicants;
