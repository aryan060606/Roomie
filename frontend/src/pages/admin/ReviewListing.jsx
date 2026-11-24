
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Calendar,
  Building2,
  IndianRupee,
  Mail,
  AlertTriangle
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/ReviewListing.css";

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

function formatRent(value) {
  if (value === null || value === undefined) {
    return "Not available";
  }

  return `₹${Number(value).toLocaleString("en-IN")}/month`;
}

function ReviewListing() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchListing = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/admin/properties", {
          params: {
            page: 1,
            per_page: 100,
            status: "all"
          },
          signal: controller.signal
        });

        const result = response.data?.data;

        if (!response.data?.success || !result?.success) {
          throw new Error(
            response.data?.message ||
            result?.message ||
            "Unable to fetch property listings."
          );
        }

        const properties = result.properties || [];

        const selectedListing = properties.find(
          (property) => String(property.id) === String(id)
        );

        if (!selectedListing) {
          setListing(null);
          setError(
            "Listing not found in the fetched property records."
          );
          return;
        }

        setListing(selectedListing);
      } catch (err) {
        if (
          err.name === "CanceledError" ||
          err.code === "ERR_CANCELED"
        ) {
          return;
        }

        setError(
          err.response?.data?.message ||
          err.message ||
          "Failed to load property details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchListing();

    return () => controller.abort();
  }, [id]);

  const handleAction = async (action) => {
    if (!listing || listing.approval_status !== "Pending") {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const endpoint =
        action === "Approved"
          ? `/api/admin/properties/${id}/approve`
          : `/api/admin/properties/${id}/reject`;

      const response = await api.put(endpoint);

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
          `Failed to ${action.toLowerCase()} listing.`
        );
      }

      const updatedProperty = response.data.property;

      setListing((previousListing) => ({
        ...previousListing,
        approval_status:
          updatedProperty?.approval_status || action,
        listing_status:
          updatedProperty?.listing_status ||
          (action === "Approved" ? "Published" : "Draft")
      }));

      setMessage(
        response.data.message ||
        `Listing has been ${action.toLowerCase()} successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to update listing status."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="review-listing-layout">
        <div className="review-listing-main">
          <p>Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="review-listing-layout">
        <div className="review-listing-main">
          <div className="review-not-found">
            <h2>Listing Not Found</h2>
            <p>
              {error ||
                "The property listing you are looking for does not exist."}
            </p>

            <button
              type="button"
              onClick={() => navigate("/admin/listings")}
            >
              Back to Listings
            </button>
          </div>
        </div>
      </div>
    );
  }

  const status = listing.approval_status || "Pending";

  const location = [
    listing.address,
    listing.city,
    listing.state,
    listing.pincode
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="review-listing-layout">
      <div className="review-listing-main">
        <button
          type="button"
          className="review-back-button"
          onClick={() => navigate("/admin/listings")}
        >
          <ArrowLeft size={18} />
          Back to Listings
        </button>

        <div className="review-page-header">
          <div>
            <span className="review-page-label">LISTING REVIEW</span>
            <h1>Review Property</h1>
            <p>
              Check the property information before making a decision.
            </p>
          </div>

          <span className={`review-status ${status.toLowerCase()}`}>
            {status}
          </span>
        </div>

        {error && (
          <div className="review-success-message" role="alert">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className="review-success-message" role="status">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        <div className="review-listing-content">
          <section className="review-property-section">
            <div className="review-image-container">
              {listing.primary_image ? (
                <img
                  src={listing.primary_image}
                  alt={listing.title}
                />
              ) : (
                <div className="review-image-placeholder">
                  <Building2 size={48} />
                  <span>Property image not available</span>
                </div>
              )}
            </div>

            <div className="review-property-info">
              <div className="review-property-heading">
                <div>
                  <span className="review-property-type">
                    {listing.property_type || "Property"}
                  </span>

                  <h2>{listing.title}</h2>

                  <p className="review-location">
                    <MapPin size={17} />
                    {location || "Location not available"}
                  </p>
                </div>

                <div className="review-price">
                  {formatRent(listing.rent)}
                </div>
              </div>

              <div className="review-property-features">
                <div>
                  <BedDouble size={20} />
                  <span>
                    {listing.bedrooms ?? "N/A"} Bedrooms
                  </span>
                </div>

                <div>
                  <Bath size={20} />
                  <span>
                    {listing.bathrooms ?? "N/A"} Bathrooms
                  </span>
                </div>

                <div>
                  <Maximize size={20} />
                  <span>
                    {listing.area_sqft !== null &&
                    listing.area_sqft !== undefined
                      ? `${listing.area_sqft} sq. ft.`
                      : "Area not available"}
                  </span>
                </div>
              </div>

              <div className="review-description">
                <h3>Property Description</h3>
                <p>
                  {listing.description || "Description not available."}
                </p>
              </div>

              <div className="review-amenities">
                <h3>Available Amenities</h3>
                <p>Amenity details are not available in the admin property response.</p>
              </div>

              <div className="review-description">
                <h3>Additional Information</h3>
                <p>
                  Security Deposit:{" "}
                  {listing.deposit !== null &&
                  listing.deposit !== undefined
                    ? `₹${Number(listing.deposit).toLocaleString("en-IN")}`
                    : "Not available"}
                </p>
                <p>
                  Listing Status: {listing.listing_status || "Not available"}
                </p>
                <p>
                  Available From: {formatDate(listing.available_from)}
                </p>
              </div>
            </div>
          </section>

          <aside className="review-sidebar">
            <div className="review-owner-card">
              <h3>Owner Information</h3>

              <div className="review-owner-profile">
                <div className="review-owner-avatar">
                  <User size={25} />
                </div>

                <div>
                  <h4>{listing.owner_name || "Not available"}</h4>
                  <p>Property Owner</p>
                </div>
              </div>

              <div className="review-owner-detail">
                <Mail size={17} />
                <span>{listing.owner_email || "Email not available"}</span>
              </div>

              <div className="review-owner-detail">
                <Building2 size={17} />
                <span>
                  {listing.property_type || "Property type not available"}
                </span>
              </div>

              <div className="review-owner-detail">
                <Calendar size={17} />
                <span>
                  Posted: {formatDate(listing.created_at)}
                </span>
              </div>

              <div className="review-owner-detail">
                <IndianRupee size={17} />
                <span>{formatRent(listing.rent)}</span>
              </div>
            </div>

            <div className="review-action-card">
              <h3>Admin Decision</h3>

              <p>
                Review the details carefully before approving or rejecting
                this property.
              </p>

              {status === "Pending" ? (
                <>
                  <button
                    type="button"
                    className="review-approve-button"
                    onClick={() => handleAction("Approved")}
                    disabled={saving}
                  >
                    <CheckCircle size={18} />
                    {saving ? "Processing..." : "Approve Listing"}
                  </button>

                  <button
                    type="button"
                    className="review-reject-button"
                    onClick={() => handleAction("Rejected")}
                    disabled={saving}
                  >
                    <XCircle size={18} />
                    {saving ? "Processing..." : "Reject Listing"}
                  </button>
                </>
              ) : (
                <div className="review-decision-result">
                  {status === "Approved" ? (
                    <CheckCircle size={22} />
                  ) : (
                    <XCircle size={22} />
                  )}

                  <span>Listing {status}</span>
                </div>
              )}

              <div className="review-pending-note">
                <Clock size={16} />
                <span>Current status: {status}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default ReviewListing;
