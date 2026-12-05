
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  Heart,
  CalendarDays,
  MessageCircle,
  Send,
  CheckCircle,
  Image as ImageIcon,
  Flag
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/property-details.css";

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [images, setImages] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [saved, setSaved] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [contacting, setContacting] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadProperty = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        api.get(`/api/properties/${id}`),
        api.get(`/api/properties/${id}/images`),
        api.get(`/api/properties/${id}/amenities`),
        api.get("/api/properties/saved"),
        api.get("/api/properties/applications/my")
      ]);

      const propertyResult = results[0];

      if (propertyResult.status === "rejected") {
        throw propertyResult.reason;
      }

      const propertyData = propertyResult.value.data.property;

      if (!propertyData) {
        throw new Error("Property details could not be loaded.");
      }

      setProperty(propertyData);

      if (results[1].status === "fulfilled") {
        setImages(results[1].value.data.images || []);
      } else {
        setImages([]);
      }

      if (results[2].status === "fulfilled") {
        setAmenities(
          (results[2].value.data.amenities || []).map((item) =>
            typeof item === "string" ? item : item.amenity_name
          )
        );
      } else {
        setAmenities([]);
      }

      if (results[3].status === "fulfilled") {
        const savedProperties =
          results[3].value.data.saved_properties || [];

        setSaved(
          savedProperties.some(
            (item) => Number(item.id) === Number(id)
          )
        );
      }

      if (results[4].status === "fulfilled") {
        const applications =
          results[4].value.data.applications || [];

        setAlreadyApplied(
          applications.some(
            (item) => Number(item.property_id) === Number(id)
          )
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load property details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperty();
  }, [id]);

  const handleSave = async () => {
    if (saving) return;

    setSaving(true);
    setFeedback("");

    try {
      if (saved) {
        await api.delete(`/api/properties/saved/${id}`);
        setSaved(false);
        setFeedback("Property removed from your saved list.");
      } else {
        await api.post(`/api/properties/saved/${id}`);
        setSaved(true);
        setFeedback("Property added to your saved list.");
      }
    } catch (err) {
      setFeedback(
        err.response?.data?.message ||
        "Unable to update saved property."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleContact = async () => {
    if (!property?.owner_id || contacting) return;

    setContacting(true);
    setFeedback("");

    try {
      const response = await api.post(
        "/api/messages/conversations",
        {
          participant_id: property.owner_id,
          property_id: Number(id)
        }
      );

      const conversationId = response.data.conversation_id;

      if (!conversationId) {
        throw new Error("Conversation could not be opened.");
      }

      navigate("/tenant/messages", {
        state: { conversationId }
      });
    } catch (err) {
      setFeedback(
        err.response?.data?.message ||
        err.message ||
        "Unable to contact the property owner."
      );
    } finally {
      setContacting(false);
    }
  };

  const handleApply = async (event) => {
    event.preventDefault();

    if (applying || alreadyApplied) return;

    setApplying(true);
    setFeedback("");

    try {
      await api.post(
        `/api/properties/${id}/applications`,
        {
          message: applicationMessage.trim()
        }
      );

      setAlreadyApplied(true);
      setApplicationMessage("");
      setFeedback("Your application has been submitted successfully.");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        "Unable to submit your application.";

      if (err.response?.status === 409) {
        setAlreadyApplied(true);
      }

      setFeedback(errorMessage);
    } finally {
      setApplying(false);
    }
  };
  const handleReportProperty = () => {
  navigate("/tenant/create-report", {
    state: {
      propertyId: Number(property.id),
      propertyName: property.title
    }
  });
};
  const formatPrice = (value) => {
    const amount = Number(value);

    return Number.isFinite(amount)
      ? amount.toLocaleString("en-IN")
      : "Not specified";
  };

const getPropertyImage = (image) => {
  const imageUrl =
    typeof image === "string"
      ? image
      : image?.image_url;

  if (!imageUrl) return null;

  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://") ||
    imageUrl.startsWith("data:")
  ) {
    return imageUrl;
  }

  const baseUrl = (
    import.meta.env.VITE_API_BASE_URL || ""
  ).replace(/\/+$/, "");

  return `${baseUrl}/${imageUrl.replace(/^\/+/, "")}`;
};

  const formatDate = (value) => {
    if (!value) return "Not specified";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <main className="property-details-page">
        <div className="property-details-container">
          <div className="details-loading">
            <div className="details-spinner"></div>
            <p>Loading property details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !property) {
    return (
      <main className="property-details-page">
        <div className="property-details-container">
          <div className="details-error">
            <h2>Unable to load property</h2>
            <p>{error || "Property details are unavailable."}</p>
            <button
              className="details-retry-button"
              onClick={loadProperty}
            >
              Try Again
            </button>
            <Link to="/tenant/properties" className="back-to-search">
              <ArrowLeft size={17} />
              Back to Property Search
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const location = [
    property.address,
    property.city,
    property.state,
    property.pincode
  ]
    .filter(Boolean)
    .join(", ");

  const primaryImage =
    images.find((image) => image.is_primary) || images[0];

  const otherImages = images.filter(
    (image) => image.id !== primaryImage?.id
  );

  const galleryImages = [
    primaryImage,
    otherImages[0],
    otherImages[1]
  ].filter(Boolean);

  return (
    <main className="property-details-page">
      <div className="property-details-container">
        <button
          className="back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Go Back
        </button>

        <section className="property-details-heading">
          <div>
            <span className="sample-label">Property Details</span>
            <h1>{property.title}</h1>
            <p className="property-details-location">
              <MapPin size={17} />
              {location || "Location not specified"}
            </p>
          </div>

          <button
            className={`details-save-button ${saved ? "saved" : ""}`}
            onClick={handleSave}
            disabled={saving}
            aria-label={saved ? "Remove from saved" : "Save property"}
          >
            <Heart size={19} fill={saved ? "currentColor" : "none"} />
            {saving ? "Please wait..." : saved ? "Saved" : "Save Property"}
          </button>
        </section>

        {feedback && (
          <p className="contact-message" role="status">
            {feedback}
          </p>
        )}

        <section className="property-details-gallery">
          <div className="property-main-image">
            {galleryImages[0] ? (
              <img
                src={getPropertyImage(galleryImages[0])}
                alt={property.title}
              />
            ) : (
              <div className="image-placeholder">
                <ImageIcon size={34} />
                <span>No property image available</span>
              </div>
            )}
          </div>

          <div className="property-side-images">
            {[1, 2].map((index) => {
              const image = galleryImages[index];

              return (
                <div key={index}>
                  {image ? (
                    <img
                      src={getPropertyImage(image)}
                      alt={`${property.title} ${index + 1}`}
                    />
                  ) : (
                    <div className="image-placeholder">
                      <ImageIcon size={28} />
                      <span>No image available</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="property-details-content">
          <div className="property-details-main">
            <section className="details-card">
              <div className="property-rent-row">
                <div>
                  <span className="details-muted">Monthly Rent</span>
                  <h2>₹{formatPrice(property.rent)}</h2>
                </div>
                <span className="property-type-badge">
                  {property.property_type || "Property"}
                </span>
              </div>

              <div className="property-specifications">
                <div>
                  <BedDouble size={21} />
                  <strong>{property.bedrooms ?? "—"}</strong>
                  <span>Bedrooms</span>
                </div>
                <div>
                  <Bath size={21} />
                  <strong>{property.bathrooms ?? "—"}</strong>
                  <span>Bathrooms</span>
                </div>
                <div>
                  <Maximize size={21} />
                  <strong>{property.area_sqft ?? "—"}</strong>
                  <span>Sq. Ft.</span>
                </div>
              </div>

              <div className="property-extra-details">
                <div>
                  <span>Security Deposit</span>
                  <strong>₹{formatPrice(property.deposit)}</strong>
                </div>
                <div>
                  <span>Gender Preference</span>
                  <strong>{property.gender_preference || "Not specified"}</strong>
                </div>
                <div>
                  <span>Available From</span>
                  <strong>{formatDate(property.available_from)}</strong>
                </div>
              </div>
            </section>

            <section className="details-card">
              <h2>About This Property</h2>
              <p className="property-description">
                {property.description || "No description provided."}
              </p>
            </section>

            <section className="details-card">
              <h2>Property Amenities</h2>
              {amenities.length > 0 ? (
                <div className="amenities-grid">
                  {amenities.map((amenity, index) => (
                    <div className="amenity-item" key={`${amenity}-${index}`}>
                      <CheckCircle size={18} />
                      {amenity}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="details-empty-text">
                  No amenities have been listed for this property.
                </p>
              )}
            </section>

            <section className="details-card">
              <h2>Property Location</h2>
              <p className="property-description">
                {location || "Address not provided."}
              </p>
            </section>
          </div>

          <aside className="property-details-sidebar">
            <section className="details-card owner-card">
              <h2>Property Owner</h2>
              <div className="owner-profile">
                <div className="owner-avatar">O</div>
                <div>
                  <h3>Property Owner</h3>
                  <p>Owner of this listing</p>
                </div>
              </div>

              <button
                className="contact-owner-button"
                onClick={handleContact}
                disabled={contacting || !property.owner_id}
              >
                <MessageCircle size={18} />
                {contacting ? "Opening Conversation..." : "Contact Owner"}
              </button>
              <button
  type="button"
  className="report-property-button"
  onClick={handleReportProperty}
>
  <Flag size={17} />
  Report Property
</button>
            </section>

            <section className="details-card booking-card">
              <CalendarDays size={24} />
              <h2>Interested in this property?</h2>

              {alreadyApplied ? (
                <p className="application-status">
                  You have already applied for this property.
                </p>
              ) : (
                <form onSubmit={handleApply}>
                  <p>
                    Send an application to the property owner.
                  </p>
                  <textarea
                    className="application-message-input"
                    value={applicationMessage}
                    onChange={(event) =>
                      setApplicationMessage(event.target.value)
                    }
                    placeholder="Write a message to the owner (optional)"
                    maxLength={2000}
                    rows={4}
                  />
                  <button
                    type="submit"
                    className="apply-property-button"
                    disabled={applying}
                  >
                    <Send size={17} />
                    {applying ? "Submitting..." : "Apply Now"}
                  </button>
                </form>
              )}
            </section>
          </aside>
        </div>

        <Link to="/tenant/properties" className="back-to-search">
          <ArrowLeft size={17} />
          Back to Property Search
        </Link>
      </div>
    </main>
  );
}

export default PropertyDetails;
