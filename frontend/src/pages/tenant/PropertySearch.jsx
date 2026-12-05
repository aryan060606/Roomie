
import React, { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Heart,
  BedDouble,
  Bath,
  Maximize,
  Home,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  LoaderCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import "../../styles/property-search.css";

function PropertySearch() {
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("All");
  const [maxRent, setMaxRent] = useState("");
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [properties, setProperties] = useState([]);
  const [savedProperties, setSavedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savedLoading, setSavedLoading] = useState(true);
  const [savingIds, setSavingIds] = useState([]);
  const [error, setError] = useState("");
  const [savedError, setSavedError] = useState("");
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    perPage: 9
  });

  useEffect(() => {
    let active = true;

    const loadProperties = async () => {
      setLoading(true);
      setError("");

      const params = {
        page,
        per_page: pagination.perPage,
        sort_by: sortBy
      };

      if (searchText.trim()) params.search = searchText.trim();
      if (location.trim()) params.city = location.trim();
      if (propertyType !== "All") params.property_type = propertyType;

      if (
        maxRent !== "" &&
        Number.isFinite(Number(maxRent)) &&
        Number(maxRent) >= 0
      ) {
        params.max_rent = Number(maxRent);
      }

      try {
        const response = await api.get("/api/properties/browse", {
          params
        });

        if (!active) return;

        const data = response.data || {};

        setProperties(
          Array.isArray(data.properties) ? data.properties : []
        );

        setPagination((previous) => ({
          ...previous,
          total: Number(data.total) || 0,
          totalPages: Number(data.total_pages) || 0,
          perPage: Number(data.per_page) || previous.perPage
        }));
      } catch (requestError) {
        if (!active) return;

        setProperties([]);

        setPagination((previous) => ({
          ...previous,
          total: 0,
          totalPages: 0
        }));

        setError(
          requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Unable to load properties. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProperties();

    return () => {
      active = false;
    };
  }, [
    searchText,
    location,
    propertyType,
    maxRent,
    sortBy,
    page,
    retryCount
  ]);

  useEffect(() => {
    let active = true;

    const loadSavedProperties = async () => {
      setSavedLoading(true);
      setSavedError("");

      try {
        const response = await api.get("/api/properties/saved");

        if (!active) return;

        const savedItems =
          response.data?.saved_properties || [];

        setSavedProperties(
          savedItems
            .map((property) => Number(property.id))
            .filter(Number.isFinite)
        );
      } catch (requestError) {
        if (!active) return;

        setSavedError(
          requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Saved property status could not be loaded."
        );
      } finally {
        if (active) setSavedLoading(false);
      }
    };

    loadSavedProperties();

    return () => {
      active = false;
    };
  }, []);

  const resetFilters = () => {
    setLocation("");
    setPropertyType("All");
    setMaxRent("");
    setSearchText("");
    setSortBy("newest");
    setPage(1);
  };

  const toggleSaved = async (propertyId) => {
    if (savingIds.includes(propertyId)) return;

    setSavingIds((previous) => [
      ...previous,
      propertyId
    ]);

    setSavedError("");

    const isSaved = savedProperties.includes(propertyId);

    try {
      if (isSaved) {
        await api.delete(
          `/api/properties/saved/${propertyId}`
        );

        setSavedProperties((previous) =>
          previous.filter((id) => id !== propertyId)
        );
      } else {
        await api.post(
          `/api/properties/saved/${propertyId}`
        );

        setSavedProperties((previous) => [
          ...previous,
          propertyId
        ]);
      }
    } catch (requestError) {
      setSavedError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        "Unable to update saved property. Please try again."
      );
    } finally {
      setSavingIds((previous) =>
        previous.filter((id) => id !== propertyId)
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
  const formatLocation = (property) =>
    [property.city, property.state]
      .filter(Boolean)
      .join(", ") || "Location not specified";

  return (
    <div className="property-search-page">
      <div className="property-search-header">
        <div>
          <span className="property-search-eyebrow">
            FIND YOUR NEXT HOME
          </span>

          <h1>Explore Properties</h1>

          <p>
            Discover comfortable spaces that match your lifestyle and budget.
          </p>
        </div>
      </div>

      <div className="property-search-panel">
        <div className="property-search-input-group">
          <label htmlFor="property-keyword">
            Search properties
          </label>

          <div className="property-search-input">
            <Search size={19} />

            <input
              id="property-keyword"
              type="text"
              placeholder="Search by property name or location"
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <div className="property-search-input-group">
          <label htmlFor="property-location">
            Location
          </label>

          <div className="property-search-input">
            <MapPin size={19} />

            <input
              id="property-location"
              type="text"
              placeholder="Enter city"
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <div className="property-search-input-group">
          <label htmlFor="property-type">
            Property Type
          </label>

          <select
            id="property-type"
            value={propertyType}
            onChange={(event) => {
              setPropertyType(event.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="Private Room">Private Room</option>
            <option value="Shared Room">Shared Room</option>
          </select>
        </div>

        <div className="property-search-input-group">
          <label htmlFor="property-budget">
            Maximum Rent (₹)
          </label>

          <input
            id="property-budget"
            type="number"
            min="0"
            placeholder="Enter maximum rent"
            value={maxRent}
            onChange={(event) => {
              setMaxRent(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <button
          type="button"
          className="property-reset-button"
          onClick={resetFilters}
        >
          <RotateCcw size={17} />
          Reset
        </button>
      </div>

      <div className="property-results-heading">
        <div>
          <h2>Available Properties</h2>

          <p>
            {loading
              ? "Loading properties..."
              : `Showing ${properties.length} of ${pagination.total} properties`}
          </p>
        </div>

        <div className="property-sort">
          <SlidersHorizontal size={18} />

          <label htmlFor="property-sort-select">
            Sort by:
          </label>

          <select
            id="property-sort-select"
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value);
              setPage(1);
            }}
          >
            <option value="newest">Newest</option>
            <option value="rent_low">
              Rent: Low to High
            </option>
            <option value="rent_high">
              Rent: High to Low
            </option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {savedError && (
        <div
          className="property-inline-error"
          role="alert"
        >
          <AlertCircle size={17} />
          {savedError}
        </div>
      )}

      {error && (
        <div
          className="property-request-error"
          role="alert"
        >
          <AlertCircle size={24} />

          <h3>Properties could not be loaded</h3>

          <p>{error}</p>

          <button
            type="button"
            onClick={() =>
              setRetryCount((current) => current + 1)
            }
          >
            Try Again
          </button>
        </div>
      )}

      {!error && (
        <>
          <div className="property-results-grid">
            {loading ? (
              <div className="property-loading-state">
                <LoaderCircle
                  size={30}
                  className="property-loading-icon"
                />

                <p>Finding available properties...</p>
              </div>
            ) : properties.length > 0 ? (
              properties.map((property) => {
                const isSaved = savedProperties.includes(
                  Number(property.id)
                );

                const isSaving = savingIds.includes(
                  Number(property.id)
                );

                return (
                  <article
                    className="property-card"
                    key={property.id}
                  >
                   
<div className="property-card-image">
  <Link
    to={`/tenant/properties/${property.id}`}
    className="property-card-image-link"
    aria-label={`View ${property.title || "property"} details`}
  >
    <img
      src={getPropertyImage(property.primary_image)}
      alt={property.title || "Property"}
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = fallbackImage;
      }}
    />
  </Link>

  <span className="property-listing-label">
    Verified Listing
  </span>

  <button
    type="button"
    className={`property-save-button ${
      isSaved ? "saved" : ""
    }`}
    onClick={() => toggleSaved(Number(property.id))}
    disabled={isSaving || savedLoading}
    aria-label={
      isSaved ? "Remove saved property" : "Save property"
    }
    title={
      isSaved ? "Remove saved property" : "Save property"
    }
  >
    <Heart
      size={20}
      fill={isSaved ? "currentColor" : "none"}
    />
  </button>
</div>


                    <div className="property-card-content">
                      <div className="property-card-type">
                        {property.property_type}
                      </div>

                      <h3>
  <Link
    to={`/tenant/properties/${property.id}`}
    className="property-card-title-link"
  >
    {property.title}
  </Link>
</h3>

                      <p className="property-card-location">
                        <MapPin size={16} />
                        {formatLocation(property)}
                      </p>

                      <p className="property-card-description">
                        {property.description ||
                          "No description provided for this property."}
                      </p>

                      <div className="property-card-features">
                        <span>
                          <BedDouble size={16} />
                          {property.bedrooms ?? "—"} Beds
                        </span>

                        <span>
                          <Bath size={16} />
                          {property.bathrooms ?? "—"} Baths
                        </span>

                        <span>
                          <Maximize size={16} />
                          {property.area_sqft ?? "—"} sq.ft.
                        </span>
                      </div>

                      <div className="property-card-amenities">
                        {(
                          Array.isArray(property.amenities)
                            ? property.amenities
                            : []
                        ).map((amenity, index) => (
                          <span key={`${amenity}-${index}`}>
                            {amenity}
                          </span>
                        ))}
                      </div>

                      <div className="property-card-footer">
                        <div>
                          <strong>
                            ₹
                            {Number(
                              property.rent || 0
                            ).toLocaleString("en-IN")}
                          </strong>

                          <span>/ month</span>
                        </div>

                        <Link
                          className="property-view-button"
                          to={`/tenant/properties/${property.id}`}
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="property-no-results">
                <Search size={40} />

                <h3>No properties found</h3>

                <p>
                  Try changing your search terms or adjusting your filters.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {!loading && pagination.totalPages > 1 && (
            <div className="property-pagination">
              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.max(1, current - 1)
                  )
                }
                disabled={page <= 1}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span>
                Page {page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(
                      pagination.totalPages,
                      current + 1
                    )
                  )
                }
                disabled={page >= pagination.totalPages}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default PropertySearch;
