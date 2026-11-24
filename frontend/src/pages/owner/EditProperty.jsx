
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, X } from "lucide-react";
import { api } from "../../services/api";
import "../../styles/EditProperty.css";

const fallbackImage =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85";

const getImageUrl = (imagePath) => {
  if (!imagePath) return fallbackImage;

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath;
  }

  return `${import.meta.env.VITE_API_BASE_URL}${imagePath}`;
};

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    location: "",
    type: "Apartment",
    rent: "",
    bedrooms: "",
    bathrooms: "",
    area: "",
    status: "Draft",
    image: "",
    description: "",
    amenities: "",
    availableFrom: "",
  });

  useEffect(() => {
    let isMounted = true;

    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const [propertyResponse, amenitiesResponse, imagesResponse] =
          await Promise.all([
            api.get(`/api/properties/${id}`),
            api.get(`/api/properties/${id}/amenities`),
            api.get(`/api/properties/${id}/images`),
          ]);

        if (
          !propertyResponse.data?.success ||
          !propertyResponse.data?.property
        ) {
          throw new Error(
            propertyResponse.data?.message ||
              "Unable to load property details."
          );
        }

        const property = propertyResponse.data.property;

        const amenities = Array.isArray(
          amenitiesResponse.data?.amenities
        )
          ? amenitiesResponse.data.amenities.map((item) =>
              typeof item === "string"
                ? item
                : item.amenity_name
            )
          : [];

        const images = Array.isArray(imagesResponse.data?.images)
          ? imagesResponse.data.images
          : [];

        const primaryImage =
          images.find((image) => image.is_primary) || images[0];

        if (isMounted) {
          setFormData({
            title: property.title || "",
            location: [
              property.address,
              property.city,
              property.state,
              property.pincode,
            ]
              .filter(Boolean)
              .join(", "),
            type: property.property_type || "Apartment",
            rent: property.rent ?? "",
            bedrooms: property.bedrooms ?? "",
            bathrooms: property.bathrooms ?? "",
            area: property.area_sqft ?? "",
            status:
              property.listing_status === "Published" &&
              property.approval_status === "Approved"
                ? "Published"
                : property.approval_status === "Rejected"
                  ? "Rejected"
                  : property.approval_status === "Pending"
                    ? "Pending"
                    : "Draft",
            image: primaryImage?.image_url
              ? getImageUrl(primaryImage.image_url)
              : "",
            description: property.description || "",
            amenities: amenities.join(", "),
            availableFrom: property.available_from || "",
          });
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load property details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProperty();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim() || !formData.location.trim()) {
      setError("Please enter the property title and location.");
      return;
    }

    if (!formData.rent || Number(formData.rent) <= 0) {
      setError("Please enter a valid monthly rent.");
      return;
    }

    const amenities = formData.amenities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const existingLocationParts = formData.location
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const propertyPayload = {
        title: formData.title.trim(),
        property_type: formData.type,
        address: existingLocationParts[0] || "",
        city: existingLocationParts[1] || existingLocationParts[0] || "",
        state: existingLocationParts[2] || "",
        pincode: existingLocationParts[3] || "",
        rent: Number(formData.rent),
        bedrooms: formData.bedrooms === ""
          ? null
          : String(formData.bedrooms),
        bathrooms: formData.bathrooms === ""
          ? null
          : String(formData.bathrooms),
        area_sqft: formData.area === ""
          ? null
          : Number(formData.area),
        description: formData.description.trim() || null,
        available_from: formData.availableFrom || null,
      };

      const propertyResponse = await api.put(
        `/api/properties/${id}`,
        propertyPayload
      );

      if (!propertyResponse.data?.success) {
        throw new Error(
          propertyResponse.data?.message ||
            "Unable to update property."
        );
      }

      if (amenities.length > 0) {
        const amenitiesResponse = await api.put(
          `/api/properties/${id}/amenities`,
          { amenities }
        );

        if (!amenitiesResponse.data?.success) {
          throw new Error(
            amenitiesResponse.data?.message ||
              "Property updated, but amenities could not be updated."
          );
        }
      }

      setSuccess(
        "Property updated successfully. Admin approval is required again."
      );

      window.alert(
        "Property updated successfully! Your listing is now pending admin approval."
      );

      navigate("/owner/properties");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save changes. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-loading">
        Loading property details...
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className="edit-error">
        <h2>{error}</h2>
        <button onClick={() => navigate("/owner/properties")}>
          Back to Properties
        </button>
      </div>
    );
  }

  return (
    <div className="edit-property-main">
      <button
        className="edit-back-button"
        onClick={() => navigate("/owner/properties")}
      >
        <ArrowLeft size={18} />
        Back to Properties
      </button>

      <div className="edit-page-heading">
        <span>OWNER WORKSPACE</span>
        <h1>Edit Property</h1>
        <p>Update your property listing information.</p>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "8px",
            color: "#b42318",
            backgroundColor: "#fef3f2",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "8px",
            color: "#067647",
            backgroundColor: "#ecfdf3",
          }}
        >
          {success}
        </div>
      )}

      <form className="edit-property-form" onSubmit={handleSubmit}>
        <section className="edit-form-section">
          <h2>Basic Information</h2>

          <div className="edit-form-grid">
            <div className="edit-field full-width">
              <label>Property Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter property title"
                required
              />
            </div>

            <div className="edit-field full-width">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter property location"
                required
              />
            </div>

            <div className="edit-field">
              <label>Property Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="Apartment">Apartment</option>
                <option value="Private Room">Private Room</option>
                <option value="Shared Apartment">Shared Apartment</option>
                <option value="Independent House">Independent House</option>
                <option value="PG">PG</option>
                <option value="Studio">Studio</option>
              </select>
            </div>

            <div className="edit-field">
              <label>Monthly Rent (₹)</label>
              <input
                type="number"
                name="rent"
                min="1"
                value={formData.rent}
                onChange={handleChange}
                placeholder="Enter monthly rent"
                required
              />
            </div>

            <div className="edit-field">
              <label>Bedrooms</label>
              <input
                type="number"
                name="bedrooms"
                min="0"
                value={formData.bedrooms}
                onChange={handleChange}
              />
            </div>

            <div className="edit-field">
              <label>Bathrooms</label>
              <input
                type="number"
                name="bathrooms"
                min="0"
                value={formData.bathrooms}
                onChange={handleChange}
              />
            </div>

            <div className="edit-field">
              <label>Property Area</label>
              <input
                type="number"
                name="area"
                min="0"
                value={formData.area}
                onChange={handleChange}
                placeholder="Enter area in sq.ft"
              />
            </div>

            <div className="edit-field">
              <label>Availability</label>
              <input
                type="date"
                name="availableFrom"
                value={formData.availableFrom}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className="edit-form-section">
          <h2>Property Description</h2>

          <div className="edit-field">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              placeholder="Describe your property..."
            />
          </div>

          <div className="edit-field">
            <label>Amenities</label>
            <input
              type="text"
              name="amenities"
              value={formData.amenities}
              onChange={handleChange}
              placeholder="Wi-Fi, Parking, Kitchen, Security"
            />
            <small>Separate each amenity with a comma.</small>
          </div>
        </section>

        <section className="edit-form-section">
          <h2>Property Image</h2>

          <div className="edit-field">
            <label>Current Property Image</label>

            {formData.image ? (
              <img
                className="edit-image-preview"
                src={formData.image}
                alt="Property preview"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = fallbackImage;
                }}
              />
            ) : (
              <p>No property image available.</p>
            )}
          </div>
        </section>

        <section className="edit-form-section">
          <h2>Listing Status</h2>

          <div className="edit-field">
            <label>Status</label>
            <select
              name="status"
              value={formData.status}
              disabled
            >
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Pending">Pending Approval</option>
              <option value="Rejected">Rejected</option>
            </select>
            <small>
              Property status is managed by the admin approval process.
              Saving changes sends the listing for approval again.
            </small>
          </div>
        </section>

        <div className="edit-form-actions">
          <button
            type="button"
            className="edit-cancel-button"
            onClick={() => navigate("/owner/properties")}
            disabled={saving}
          >
            <X size={17} />
            Cancel
          </button>

          <button
            type="submit"
            className="edit-save-button"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditProperty;
