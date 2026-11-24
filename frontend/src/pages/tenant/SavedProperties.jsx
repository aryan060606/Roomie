
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  MapPin,
  BedDouble,
  Bath,
  ArrowRight,
  Search,
  Trash2,
  AlertCircle,
  LoaderCircle
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/saved-properties.css";

function SavedProperties() {
  const [savedProperties, setSavedProperties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingIds, setRemovingIds] = useState([]);
  const [removeError, setRemoveError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchSavedProperties = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/properties/saved");

        if (active) {
          setSavedProperties(response.data.saved_properties || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load your saved properties. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchSavedProperties();

    return () => {
      active = false;
    };
  }, [retryCount]);

  const filteredProperties = useMemo(() => {
    const searchText = searchTerm.trim().toLowerCase();

    if (!searchText) {
      return savedProperties;
    }

    return savedProperties.filter((property) => {
      const title = property.title || "";
      const city = property.city || "";
      const state = property.state || "";
      const propertyType = property.property_type || "";

      return (
        title.toLowerCase().includes(searchText) ||
        city.toLowerCase().includes(searchText) ||
        state.toLowerCase().includes(searchText) ||
        propertyType.toLowerCase().includes(searchText)
      );
    });
  }, [savedProperties, searchTerm]);

  const removeProperty = async (propertyId) => {
    try {
      setRemoveError("");
      setRemovingIds((currentIds) => [...currentIds, propertyId]);

      await api.delete(`/api/properties/saved/${propertyId}`);

      setSavedProperties((currentProperties) =>
        currentProperties.filter((property) => property.id !== propertyId)
      );
    } catch (err) {
      setRemoveError(
        err.response?.data?.message ||
        "Unable to remove this property. Please try again."
      );
    } finally {
      setRemovingIds((currentIds) =>
        currentIds.filter((id) => id !== propertyId)
      );
    }
  };
const fallbackImage =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85";

const getPropertyImage = (image) => {
  if (!image) return fallbackImage;

  return image.startsWith("http")
    ? image
    : `${import.meta.env.VITE_API_BASE_URL}${image}`;
};
  const formatRent = (rent) => {
    const amount = Number(rent);

    if (!Number.isFinite(amount)) {
      return "N/A";
    }

    return `₹${amount.toLocaleString("en-IN")}`;
  };

  return (
    <main className="saved-properties-page">
      <div className="saved-properties-container">
        <header className="saved-properties-header">
          <div>
            <span className="saved-eyebrow">YOUR COLLECTION</span>
            <h1>Saved Properties</h1>
            <p>
              Keep track of the spaces you like and revisit them whenever
              you're ready.
            </p>
          </div>

          <div className="saved-total">
            <Heart size={20} fill="currentColor" />
            <span>{savedProperties.length} Saved</span>
          </div>
        </header>

        <section className="saved-search-section">
          <div className="saved-search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search saved properties by name or location..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </section>

        {removeError && (
          <div className="saved-error-message" role="alert">
            <AlertCircle size={18} />
            <span>{removeError}</span>
          </div>
        )}

        {loading ? (
          <section className="saved-loading-state">
            <LoaderCircle size={32} className="saved-loading-icon" />
            <p>Loading your saved properties...</p>
          </section>
        ) : error ? (
          <section className="saved-empty-state">
            <div className="saved-empty-icon">
              <AlertCircle size={34} />
            </div>
            <h2>Unable to load saved properties</h2>
            <p>{error}</p>
            <button
              type="button"
              className="explore-properties-btn saved-retry-button"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try Again
              <ArrowRight size={17} />
            </button>
          </section>
        ) : filteredProperties.length > 0 ? (
          <section className="saved-properties-grid">
            {filteredProperties.map((property) => {
              const isRemoving = removingIds.includes(property.id);
              const location = [property.city, property.state]
                .filter(Boolean)
                .join(", ");

              return (
                <article className="saved-property-card" key={property.id}>
                  <div className="saved-property-image">
                    <img
  src={getPropertyImage(property.primary_image)}
  alt={property.title || "Saved property"}
  loading="lazy"
  onError={(event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = fallbackImage;
  }}
/>

                    <button
                      type="button"
                      className="remove-saved-button"
                      onClick={() => removeProperty(property.id)}
                      disabled={isRemoving}
                      aria-label={`Remove ${property.title} from saved properties`}
                      title="Remove saved property"
                    >
                      {isRemoving ? (
                        <LoaderCircle size={17} className="saved-loading-icon" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>

                  <div className="saved-property-info">
                    <div className="saved-property-type">
                      {property.property_type || "Property"}
                    </div>

                    <h2>{property.title}</h2>

                    <p className="saved-property-location">
                      <MapPin size={15} />
                      {location || "Location not available"}
                    </p>

                    <div className="saved-property-specs">
                      {property.bedrooms && (
                        <span>
                          <BedDouble size={16} />
                          {property.bedrooms} Bed
                        </span>
                      )}

                      {property.bathrooms && (
                        <span>
                          <Bath size={16} />
                          {property.bathrooms} Bath
                        </span>
                      )}
                    </div>

                    {property.amenities?.length > 0 && (
                      <div className="saved-property-amenities">
                        {property.amenities.slice(0, 3).map((amenity, index) => (
                          <span key={`${property.id}-${index}`}>
                            {amenity}
                          </span>
                        ))}
                        {property.amenities.length > 3 && (
                          <span>+{property.amenities.length - 3} more</span>
                        )}
                      </div>
                    )}

                    <div className="saved-property-footer">
                      <div>
                        <strong>{formatRent(property.rent)}</strong>
                        <small>/month</small>
                      </div>

                      <Link
                        to={`/tenant/properties/${property.id}`}
                        className="view-saved-property"
                      >
                        View Details
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <section className="saved-empty-state">
            <div className="saved-empty-icon">
              <Heart size={34} />
            </div>

            <h2>
              {savedProperties.length === 0
                ? "No saved properties yet"
                : "No matching properties found"}
            </h2>

            <p>
              {savedProperties.length === 0
                ? "Explore available properties and save the ones you like. They will appear here."
                : "Try searching with another property name or location."}
            </p>

            {savedProperties.length === 0 && (
              <Link to="/tenant/properties" className="explore-properties-btn">
                Explore Properties
                <ArrowRight size={17} />
              </Link>
            )}
          </section>
        )}

        <div className="saved-page-bottom">
          <Link to="/tenant/properties">
            <ArrowRight size={16} />
            Explore More Properties
          </Link>
        </div>
      </div>
    </main>
  );
}

export default SavedProperties;
