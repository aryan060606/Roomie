
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  IndianRupee,
  Edit,
  Building2,
  CheckCircle,
  Clock,
  PauseCircle,
  Image as ImageIcon,
  CalendarDays,
  Home,
  Ruler,
} from "lucide-react";

import { api } from "../../services/api";
import "../../styles/OwnerPropertyDetails.css";

function OwnerPropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchPropertyDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [propertyResponse, amenitiesResponse, imagesResponse] =
          await Promise.all([
            api.get(`/api/properties/${id}`),
            api.get(`/api/properties/${id}/amenities`),
            api.get(`/api/properties/${id}/images`),
          ]);

        if (!isMounted) return;

        const propertyData = propertyResponse.data?.property;
        const amenitiesData = amenitiesResponse.data?.amenities;
        const imagesData = imagesResponse.data?.images;

        if (!propertyData) {
          throw new Error("Property details could not be found.");
        }

        const primaryImage =
          Array.isArray(imagesData)
            ? imagesData.find((image) => image.is_primary) ||
              imagesData[0]
            : null;

        const imageUrl = primaryImage?.image_url
          ? primaryImage.image_url.startsWith("http")
            ? primaryImage.image_url
            : `${import.meta.env.VITE_API_BASE_URL}${primaryImage.image_url}`
          : null;

        const location = [
          propertyData.address,
          propertyData.city,
          propertyData.state,
          propertyData.pincode,
        ]
          .filter(Boolean)
          .join(", ");

        const listingStatus = String(
          propertyData.listing_status || ""
        ).toLowerCase();

        const approvalStatus = String(
          propertyData.approval_status || ""
        ).toLowerCase();

        let status = "Draft";

        if (approvalStatus === "rejected") {
          status = "Rejected";
        } else if (approvalStatus === "pending") {
          status = "Pending Approval";
        } else if (listingStatus === "paused") {
          status = "Paused";
        } else if (
          listingStatus === "published" &&
          approvalStatus === "approved"
        ) {
          status = "Published";
        }

        const availableFrom = propertyData.available_from
          ? new Date(
              `${propertyData.available_from}T00:00:00`
            ).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : "Not specified";

        setProperty({
          id: propertyData.id,
          title: propertyData.title,
          location: location || "Location not provided",
          type: propertyData.property_type,
          rent: propertyData.rent,
          deposit: propertyData.deposit,
          status,
          bedrooms: propertyData.bedrooms,
          bathrooms: propertyData.bathrooms,
          area: propertyData.area_sqft
            ? `${Number(propertyData.area_sqft).toLocaleString("en-IN")} sq.ft`
            : "Not specified",
          image: imageUrl,
          description: propertyData.description,
          amenities: Array.isArray(amenitiesData)
            ? amenitiesData.map((amenity) => amenity.amenity_name)
            : [],
          availableFrom,
        });
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load property details."
        );
        setProperty(null);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPropertyDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleEdit = () => {
    navigate(`/owner/properties/edit/${id}`);
  };

  if (loading) {
    return (
      <div className="owner-details-main">
        <div className="property-not-found">
          <Building2 size={45} />
          <h2>Loading Property Details</h2>
          <p>Please wait while we load your property information.</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="owner-details-main">
        <div className="property-not-found">
          <Building2 size={45} />
          <h2>Property Not Found</h2>
          <p>
            {error ||
              "This property may have been deleted or is no longer available."}
          </p>
          <button onClick={() => navigate("/owner/properties")}>
            Back to Manage Properties
          </button>
        </div>
      </div>
    );
  }

  const statusIcon =
    property.status === "Published" ? (
      <CheckCircle size={17} />
    ) : property.status === "Draft" ||
      property.status === "Pending Approval" ? (
      <Clock size={17} />
    ) : property.status === "Rejected" ? (
      <Clock size={17} />
    ) : (
      <PauseCircle size={17} />
    );

  const amenities = Array.isArray(property.amenities)
    ? property.amenities
    : [];

  return (
    <div className="owner-details-main">
      <button
        className="details-back-button"
        onClick={() => navigate("/owner/properties")}
      >
        <ArrowLeft size={19} />
        Back to Properties
      </button>

      <div className="details-page-header">
        <div>
          <span className="details-workspace-label">
            OWNER WORKSPACE
          </span>

          <h1>Property Details</h1>

          <p>View and manage your property listing.</p>
        </div>

        <button
          className="details-edit-button"
          onClick={handleEdit}
        >
          <Edit size={18} />
          Edit Property
        </button>
      </div>

      <section className="details-image-section">
        <div className="details-main-image">
          {property.image ? (
            <img
              src={property.image}
              alt={property.title}
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="details-image-placeholder">
              <ImageIcon size={45} />
              <span>Property image unavailable</span>
            </div>
          )}

          <div
            className={`details-status ${property.status
              ?.toLowerCase()
              .replace(/\s+/g, "-")}`}
          >
            {statusIcon}
            {property.status}
          </div>
        </div>
      </section>

      <div className="details-content-grid">
        <div className="details-left-column">
          <section className="details-info-card">
            <div className="details-title-row">
              <div>
                <span className="details-property-type">
                  {property.type || "Property"}
                </span>

                <h2>{property.title}</h2>

                <p className="details-location">
                  <MapPin size={19} />
                  {property.location || "Location not provided"}
                </p>
              </div>
            </div>

            <div className="details-feature-grid">
              <div className="details-feature">
                <BedDouble size={22} />
                <div>
                  <strong>{property.bedrooms ?? "—"}</strong>
                  <span>Bedrooms</span>
                </div>
              </div>

              <div className="details-feature">
                <Bath size={22} />
                <div>
                  <strong>{property.bathrooms ?? "—"}</strong>
                  <span>Bathrooms</span>
                </div>
              </div>

              <div className="details-feature">
                <Home size={22} />
                <div>
                  <strong>{property.type || "Property"}</strong>
                  <span>Property Type</span>
                </div>
              </div>

              <div className="details-feature">
                <Ruler size={22} />
                <div>
                  <strong>{property.area || "Not specified"}</strong>
                  <span>Property Area</span>
                </div>
              </div>
            </div>
          </section>

          <section className="details-info-card">
            <h3>Property Description</h3>

            <p className="details-description">
              {property.description ||
                "No property description has been added yet."}
            </p>
          </section>

          <section className="details-info-card">
            <h3>Amenities & Facilities</h3>

            {amenities.length > 0 ? (
              <div className="details-amenities">
                {amenities.map((amenity, index) => (
                  <div className="details-amenity" key={index}>
                    <CheckCircle size={16} />
                    {amenity}
                  </div>
                ))}
              </div>
            ) : (
              <p className="details-description">
                No amenities have been added.
              </p>
            )}
          </section>
        </div>

        <aside className="details-right-column">
          <section className="details-rent-card">
            <span>Monthly Rent</span>

            <h2>
              <IndianRupee size={25} />
              {Number(property.rent || 0).toLocaleString("en-IN")}
            </h2>

            <p>Per month</p>

            <hr />

            <div className="details-available">
              <CalendarDays size={18} />
              <div>
                <span>Availability</span>
                <strong>{property.availableFrom || "Not specified"}</strong>
              </div>
            </div>
          </section>

          <section className="details-info-card details-management-card">
            <h3>Listing Management</h3>

            <div className="details-management-status">
              {statusIcon}
              <div>
                <span>Current Status</span>
                <strong>{property.status}</strong>
              </div>
            </div>

            <button
              className="details-management-edit"
              onClick={handleEdit}
            >
              <Edit size={17} />
              Edit Listing
            </button>

            <button
              className="details-management-back"
              onClick={() => navigate("/owner/properties")}
            >
              Manage All Properties
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default OwnerPropertyDetails;
