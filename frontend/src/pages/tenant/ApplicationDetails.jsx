
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Home,
  BedDouble,
  Bath,
  Maximize,
  User,
  MessageCircle,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/application-details.css";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status) {
  if (status === "Accepted") return "Approved";
  return status || "Pending";
}

function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [property, setProperty] = useState(null);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplicationDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/properties/applications/${id}`);

      setApplication(response.data.application);
      setProperty(response.data.property);
      setOwner(response.data.owner);
    } catch (err) {
      setApplication(null);
      setProperty(null);
      setOwner(null);

      setError(
        err.response?.data?.message ||
          "Unable to load application details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplicationDetails();
  }, [fetchApplicationDetails]);

  if (loading) {
    return (
      <main className="application-details-page">
        <div className="application-details-container">
          <div className="application-details-loading">
            <div className="application-details-spinner"></div>
            <p>Loading application details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="application-details-page">
        <div className="application-details-container">
          <button
            type="button"
            className="application-details-back"
            onClick={() => navigate("/tenant/applications")}
          >
            <ArrowLeft size={17} />
            Back to Applications
          </button>

          <div className="application-details-error">
            <FileText size={42} />
            <h1>Unable to Load Application</h1>
            <p>{error}</p>

            <button
              type="button"
              onClick={fetchApplicationDetails}
              className="application-details-retry"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!application || !property) {
    return (
      <main className="application-details-page">
        <div className="application-details-container">
          <div className="application-details-not-found">
            <FileText size={42} />
            <h1>Application Not Found</h1>
            <p>
              We couldn't find the application you're looking for.
            </p>
            <Link to="/tenant/applications">
              <ArrowLeft size={16} />
              Back to Applications
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const status = formatStatus(application.status);
  const statusClass = status.toLowerCase();

  const statusIcon =
    status === "Approved" ? (
      <CheckCircle size={18} />
    ) : status === "Rejected" ? (
      <XCircle size={18} />
    ) : (
      <Clock size={18} />
    );

  const applicationDate = formatDate(application.created_at);
  const propertyLocation = [
    property.address,
    property.city,
    property.state,
    property.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const primaryImage =
    property.images?.find((image) => image.is_primary) ||
    property.images?.[0];

  const ownerName = owner?.full_name || "Property Owner";

  const statusMessage =
    status === "Approved"
      ? "Your application has been accepted by the property owner."
      : status === "Rejected"
      ? "Your application has been rejected by the property owner."
      : "Your application has been submitted and is waiting for the owner's decision.";

  return (
    <main className="application-details-page">
      <div className="application-details-container">
        <button
          type="button"
          className="application-details-back"
          onClick={() => navigate("/tenant/applications")}
        >
          <ArrowLeft size={17} />
          Back to Applications
        </button>

        <div className="application-details-heading">
          <div>
            <span className="application-details-eyebrow">
              TENANT PORTAL
            </span>
            <h1>Application Details</h1>
            <p>Review your property application information.</p>
          </div>

          <span className={`application-details-status ${statusClass}`}>
            {statusIcon}
            {status}
          </span>
        </div>

        <div className="application-details-layout">
          <div className="application-details-main">
            <section className="application-details-card">
              <div className="application-details-section-heading">
                <Home size={20} />
                <h2>Property Information</h2>
              </div>

              <div className="application-property-placeholder">
                {primaryImage?.image_url ? (
                  <img
                    src={primaryImage.image_url}
                    alt={property.title}
                  />
                ) : (
                  <>
                    <Home size={42} />
                    <span>Property image unavailable</span>
                  </>
                )}
              </div>

              <div className="application-property-info">
                <h3>{property.title}</h3>

                <p>
                  <MapPin size={15} />
                  {propertyLocation || "Location not available"}
                </p>

                <strong>
                  ₹
                  {Number(property.rent || 0).toLocaleString("en-IN")}
                  <small> / month</small>
                </strong>
              </div>

              <div className="application-property-features">
                {property.property_type && (
                  <span>
                    <Home size={17} />
                    {property.property_type}
                  </span>
                )}

                {property.bedrooms !== null &&
                  property.bedrooms !== undefined && (
                    <span>
                      <BedDouble size={17} />
                      {property.bedrooms} Bedrooms
                    </span>
                  )}

                {property.bathrooms !== null &&
                  property.bathrooms !== undefined && (
                    <span>
                      <Bath size={17} />
                      {property.bathrooms} Bathrooms
                    </span>
                  )}

                {property.area_sqft !== null &&
                  property.area_sqft !== undefined && (
                    <span>
                      <Maximize size={17} />
                      {property.area_sqft} sq ft
                    </span>
                  )}
              </div>

              {property.amenities?.length > 0 && (
                <div className="application-property-amenities">
                  <h3>Property Amenities</h3>
                  <div>
                    {property.amenities.map((amenity, index) => (
                      <span key={`${amenity}-${index}`}>
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="application-details-card">
              <div className="application-details-section-heading">
                <FileText size={20} />
                <h2>Your Application</h2>
              </div>

              <div className="application-information-grid">
                <div>
                  <span>Application ID</span>
                  <strong>
                    ROOMIE-APP-
                    {String(application.id).padStart(4, "0")}
                  </strong>
                </div>

                <div>
                  <span>Application Date</span>
                  <strong>{applicationDate}</strong>
                </div>

                <div>
                  <span>Available From</span>
                  <strong>{formatDate(property.available_from)}</strong>
                </div>

                <div>
                  <span>Application Status</span>
                  <strong
                    className={`application-inline-status ${statusClass}`}
                  >
                    {status}
                  </strong>
                </div>
              </div>

              <div className="application-tenant-message">
                <h3>Your Message to the Owner</h3>
                <p>
                  {application.message ||
                    "No message was added to this application."}
                </p>
              </div>
            </section>

            <section className="application-details-card">
              <div className="application-details-section-heading">
                <MessageCircle size={20} />
                <h2>Application Update</h2>
              </div>

              <div
                className={`application-owner-response ${statusClass}`}
              >
                {statusIcon}
                <p>{statusMessage}</p>
              </div>
            </section>
          </div>

          <aside className="application-details-sidebar">
            <section className="application-details-card">
              <div className="application-details-section-heading">
                <User size={20} />
                <h2>Property Owner</h2>
              </div>

              <div className="application-owner-profile">
                <div className="application-owner-avatar">
                  {ownerName.charAt(0).toUpperCase()}
                </div>

                <div>
                  <strong>{ownerName}</strong>
                  <span>Property Owner</span>
                </div>
              </div>

              <div className="application-owner-email">
                Owner contact information is not available here.
              </div>

              <button
                type="button"
                className="application-contact-button"
                disabled
                title="Owner ID is not currently provided by the application details API"
              >
                <MessageCircle size={17} />
                Contact Owner Unavailable
              </button>
            </section>

            <section className="application-details-card application-timeline-card">
              <div className="application-details-section-heading">
                <CalendarDays size={20} />
                <h2>Application Timeline</h2>
              </div>

              <div className="application-timeline">
                <div className="application-timeline-item completed">
                  <span className="application-timeline-dot">
                    <CheckCircle size={15} />
                  </span>

                  <div>
                    <strong>Application Submitted</strong>
                    <p>{applicationDate}</p>
                  </div>
                </div>

                <div
                  className={`application-timeline-item ${
                    status !== "Pending" ? "completed" : "current"
                  }`}
                >
                  <span className="application-timeline-dot">
                    {status === "Pending" ? (
                      <Clock size={15} />
                    ) : (
                      <CheckCircle size={15} />
                    )}
                  </span>

                  <div>
                    <strong>Owner Review</strong>
                    <p>
                      {status === "Pending"
                        ? "Waiting for owner response"
                        : "Review completed"}
                    </p>
                  </div>
                </div>

                <div
                  className={`application-timeline-item ${
                    status === "Pending"
                      ? ""
                      : status === "Approved"
                      ? "completed"
                      : "rejected-step"
                  }`}
                >
                  <span className="application-timeline-dot">
                    {status === "Approved" ? (
                      <CheckCircle size={15} />
                    ) : status === "Rejected" ? (
                      <XCircle size={15} />
                    ) : (
                      <Clock size={15} />
                    )}
                  </span>

                  <div>
                    <strong>Final Decision</strong>
                    <p>
                      {status === "Pending"
                        ? "Decision pending"
                        : status}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <div className="application-details-help">
              <ShieldCheck size={23} />
              <h3>Stay Safe on Roomie</h3>
              <p>
                Always communicate through trusted channels and verify
                property details before making payments.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default ApplicationDetails;
