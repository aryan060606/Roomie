
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  CheckCircle,
  Clock,
  PauseCircle,
  Search,
  SlidersHorizontal,
  MapPin,
  BedDouble,
  Bath,
  Eye,
  Edit,
  Trash2,
  Plus,
  Play,
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/ManageProperties.css";

const fallbackImage =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85";

const getPropertyStatus = (property) => {
  const listingStatus = String(
    property.listing_status || ""
  ).toLowerCase();

  const approvalStatus = String(
    property.approval_status || ""
  ).toLowerCase();

  if (listingStatus === "paused") {
    return "Paused";
  }

  if (approvalStatus === "rejected") {
    return "Rejected";
  }

  if (
    listingStatus === "published" &&
    approvalStatus === "approved"
  ) {
    return "Published";
  }

  if (approvalStatus === "pending") {
    return "Pending";
  }

  return "Draft";
};

const formatProperty = (property) => ({
  id: property.id,
  title: property.title || "Untitled Property",
  location: [property.city, property.state]
    .filter(Boolean)
    .join(", ") || "Location not available",
  type: property.property_type || "Property",
  rent: Number(property.rent || 0),
  status: getPropertyStatus(property),
  bedrooms: Number(property.bedrooms || 0),
  bathrooms: Number(property.bathrooms || 0),
  image: property.primary_image
  ? property.primary_image.startsWith("http")
    ? property.primary_image
    : `${import.meta.env.VITE_API_BASE_URL}${property.primary_image}`
  : fallbackImage,
  listingStatus: property.listing_status,
  approvalStatus: property.approval_status,
});

function ManageProperties() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingIds, setDeletingIds] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/properties/");

        if (!response.data?.success) {
          throw new Error(
            response.data?.message || "Unable to load properties."
          );
        }

        const propertyList = Array.isArray(
          response.data.properties
        )
          ? response.data.properties
          : [];

        if (isMounted) {
          setProperties(propertyList.map(formatProperty));
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Failed to load properties. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProperties();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalProperties = properties.length;

  const publishedProperties = properties.filter(
    (property) => property.status === "Published"
  ).length;

  const draftProperties = properties.filter(
    (property) =>
      property.status === "Draft" ||
      property.status === "Pending"
  ).length;

  const pausedProperties = properties.filter(
    (property) => property.status === "Paused"
  ).length;

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        property.title.toLowerCase().includes(search) ||
        property.location.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All Status" ||
        property.status === statusFilter;

      const matchesType =
        typeFilter === "All Types" ||
        property.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [properties, searchTerm, statusFilter, typeFilter]);

  const handleEdit = (id) => {
    navigate(`/owner/properties/edit/${id}`);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setDeletingIds((previous) => [...previous, id]);
      setError("");

      const response = await api.delete(
        `/api/properties/${id}`
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to delete property."
        );
      }

      setProperties((previousProperties) =>
        previousProperties.filter(
          (property) => String(property.id) !== String(id)
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to delete property. Please try again."
      );
    } finally {
      setDeletingIds((previous) =>
        previous.filter(
          (propertyId) => String(propertyId) !== String(id)
        )
      );
    }
  };

  return (
    <div className="manage-properties-main">
      <div className="manage-properties-header">
        <div>
          <span className="manage-workspace-label">
            OWNER WORKSPACE
          </span>

          <h1>Manage Properties</h1>

          <p>
            Manage, update and monitor your property listings.
          </p>
        </div>

        <button
          className="add-property-button"
          onClick={() => navigate("/owner/properties/add")}
        >
          <Plus size={20} />
          Add Property
        </button>
      </div>

      <section className="property-statistics">
        <div className="property-stat-card">
          <div className="stat-icon green">
            <Building2 size={25} />
          </div>

          <div>
            <span>Total Properties</span>
            <h2>{totalProperties}</h2>
          </div>
        </div>

        <div className="property-stat-card">
          <div className="stat-icon blue">
            <CheckCircle size={25} />
          </div>

          <div>
            <span>Published</span>
            <h2>{publishedProperties}</h2>
          </div>
        </div>

        <div className="property-stat-card">
          <div className="stat-icon orange">
            <Clock size={25} />
          </div>

          <div>
            <span>Drafts</span>
            <h2>{draftProperties}</h2>
          </div>
        </div>

        <div className="property-stat-card">
          <div className="stat-icon purple">
            <PauseCircle size={25} />
          </div>

          <div>
            <span>Paused</span>
            <h2>{pausedProperties}</h2>
          </div>
        </div>
      </section>

      <section className="property-toolbar">
        <div className="property-search">
          <Search size={21} />

          <input
            type="text"
            placeholder="Search properties by name or location..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />
        </div>

        <SlidersHorizontal
          className="property-filter-icon"
          size={21}
        />

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
        >
          <option>All Status</option>
          <option>Published</option>
          <option>Draft</option>
          <option>Pending</option>
          <option>Paused</option>
          <option>Rejected</option>
        </select>

        <select
          value={typeFilter}
          onChange={(event) =>
            setTypeFilter(event.target.value)
          }
        >
          <option>All Types</option>
          <option>Apartment</option>
          <option>Private Room</option>
          <option>Shared Apartment</option>
          <option>Independent House</option>
          <option>PG</option>
          <option>Studio</option>
        </select>
      </section>

      <section className="all-properties-section">
        <div className="all-properties-heading">
          <h2>All Properties</h2>

          <span>
            {filteredProperties.length} properties found
          </span>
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

        {loading ? (
          <div className="no-properties">
            <Building2 size={40} />
            <h3>Loading Properties...</h3>
            <p>Please wait while we fetch your properties.</p>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="no-properties">
            <Building2 size={40} />

            <h3>
              {properties.length === 0
                ? "No Properties Yet"
                : "No Properties Found"}
            </h3>

            <p>
              {properties.length === 0
                ? "Add your first property to get started."
                : "Try changing your search or filter settings."}
            </p>
          </div>
        ) : (
          <div className="properties-grid">
            {filteredProperties.map((property) => (
              <article
                className="property-card"
                key={property.id}
                onClick={() => handleEdit(property.id)}
                style={{ cursor: "pointer" }}
              >
                <div className="property-image-container">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="property-card-image"
                    onError={(event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = fallbackImage;
}}
                  />

                  <span
                    className={`property-status-badge ${property.status.toLowerCase()}`}
                  >
                    {property.status}
                  </span>
                </div>

                <div className="property-card-content">
                  <div className="property-card-title-row">
                    <h3>{property.title}</h3>

                    <span className="property-type-badge">
                      {property.type || "Property"}
                    </span>
                  </div>

                  <p className="property-location">
                    <MapPin size={18} />
                    {property.location}
                  </p>

                  <div className="property-features">
                    <span>
                      <BedDouble size={19} />
                      {property.bedrooms} Beds
                    </span>

                    <span>
                      <Bath size={19} />
                      {property.bathrooms} Baths
                    </span>
                  </div>

                  <div className="property-card-footer">
                    <div className="property-rent">
                      ₹
                      {Number(property.rent || 0).toLocaleString(
                        "en-IN"
                      )}
                      <span>/ month</span>
                    </div>

                    <div className="property-actions">
                      <button
                        title="View Property"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleEdit(property.id);
                        }}
                      >
                        <Eye size={20} />
                      </button>

                      <button
                        title="Edit Property"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleEdit(property.id);
                        }}
                      >
                        <Edit size={20} />
                      </button>

                      <button
                        title={
                          property.status === "Paused"
                            ? "Resume Property"
                            : "Pause Property"
                        }
                        disabled
                        onClick={(event) => {
                          event.stopPropagation();
                        }}
                      >
                        {property.status === "Paused" ? (
                          <Play size={19} />
                        ) : (
                          <PauseCircle size={19} />
                        )}
                      </button>

                      <button
                        title="Delete Property"
                        disabled={deletingIds.some(
                          (id) => String(id) === String(property.id)
                        )}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDelete(property.id);
                        }}
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ManageProperties;
