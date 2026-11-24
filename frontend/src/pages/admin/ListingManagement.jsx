
import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Building2,
  MapPin,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/ListingManagement.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatRent(value) {
  const rent = Number(value);

  if (!Number.isFinite(rent)) return "Not available";

  return `₹${rent.toLocaleString("en-IN")}`;
}

function getImageUrl(image) {
  if (!image) return "";

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  return `${API_BASE_URL.replace(/\/$/, "")}/${image.replace(/^\//, "")}`;
}

function mapProperty(property) {
  const images = property.images || [];

  return {
    id: property.id,
    title: property.title || "Untitled Property",
    owner: property.owner_name || "Not available",
    ownerEmail: property.owner_email || "Not available",
    location: [
      property.address,
      property.city,
      property.state,
      property.pincode
    ]
      .filter(Boolean)
      .join(", ") || "Location not available",
    type: property.property_type || "Not available",
    rent: Number(property.rent) || 0,
    deposit: Number(property.deposit) || 0,
    bedrooms: property.bedrooms || "Not available",
    bathrooms: property.bathrooms || "Not available",
    area: property.area_sqft,
    availableFrom: property.available_from,
    status: property.approval_status || "Pending",
    listingStatus: property.listing_status || "Not available",
    date: formatDate(property.created_at),
    description: property.description || "No description available.",
    image: getImageUrl(
      property.primary_image ||
      images[0]?.image_url
    ),
    images: images.map((image) => ({
      ...image,
      image_url: getImageUrl(image.image_url)
    }))
  };
}

function ListingManagement() {
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedListing, setSelectedListing] = useState(null);

  const [stats, setStats] = useState({
    total_listings: 0,
    pending_listings: 0,
    approved_listings: 0,
    rejected_listings: 0
  });

  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    pages: 0,
    has_next: false,
    has_prev: false
  });

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchListings = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/admin/properties", {
        params: {
          page: pagination.page,
          per_page: pagination.per_page,
          search: search.trim(),
          status: filterStatus.toLowerCase()
        },
        signal
      });

      const result = response.data?.data;

      if (!response.data?.success || !result?.success) {
        throw new Error(
          response.data?.message ||
          result?.message ||
          "Failed to fetch property listings."
        );
      }

      const propertyList = (result.properties || []).map(mapProperty);

      setListings(propertyList);
      setStats(result.stats || {
        total_listings: 0,
        pending_listings: 0,
        approved_listings: 0,
        rejected_listings: 0
      });

      setPagination((previous) => ({
        ...previous,
        ...(result.pagination || {})
      }));

      setSelectedListing((previous) => {
        if (!previous) return null;

        return propertyList.find(
          (listing) => listing.id === previous.id
        ) || null;
      });
    } catch (requestError) {
      if (requestError.code === "ERR_CANCELED") return;

      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to load property listings."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [
    pagination.page,
    pagination.per_page,
    search,
    filterStatus
  ]);

  useEffect(() => {
    const controller = new AbortController();

    fetchListings(controller.signal);

    return () => controller.abort();
  }, [fetchListings]);

  const updateStatus = async (id, newStatus) => {
    try {
      setActionLoading(true);
      setError("");

      const endpoint =
        newStatus === "Approved"
          ? `/api/admin/properties/${id}/approve`
          : `/api/admin/properties/${id}/reject`;

      const response = await api.put(endpoint);

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
          `Failed to ${newStatus.toLowerCase()} property.`
        );
      }

      setSelectedListing(null);

      await fetchListings();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to update property status."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const changePage = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.pages ||
      nextPage === pagination.page
    ) {
      return;
    }

    setPagination((previous) => ({
      ...previous,
      page: nextPage
    }));
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPagination((previous) => ({
      ...previous,
      page: 1
    }));
  };

  const handleFilterChange = (value) => {
    setFilterStatus(value);
    setPagination((previous) => ({
      ...previous,
      page: 1
    }));
  };

  return (
    <div className="listing-management-page">
      <div className="listing-management-main">
        <header className="listing-page-header">
          <div>
            <p className="listing-eyebrow">ADMIN WORKSPACE</p>
            <h1>Listing Management</h1>
            <p className="listing-subtitle">
              Review and manage property listings submitted by owners.
            </p>
          </div>

          <div className="listing-header-icon">
            <Building2 size={25} />
          </div>
        </header>

        <section className="listing-stats">
          <div className="listing-stat-card">
            <div className="listing-stat-icon total">
              <Building2 size={22} />
            </div>
            <div>
              <p>Total Listings</p>
              <h2>{stats.total_listings}</h2>
            </div>
          </div>

          <div className="listing-stat-card">
            <div className="listing-stat-icon pending">
              <Clock size={22} />
            </div>
            <div>
              <p>Pending Review</p>
              <h2>{stats.pending_listings}</h2>
            </div>
          </div>

          <div className="listing-stat-card">
            <div className="listing-stat-icon approved">
              <CheckCircle size={22} />
            </div>
            <div>
              <p>Approved</p>
              <h2>{stats.approved_listings}</h2>
            </div>
          </div>

          <div className="listing-stat-card">
            <div className="listing-stat-icon rejected">
              <XCircle size={22} />
            </div>
            <div>
              <p>Rejected</p>
              <h2>{stats.rejected_listings}</h2>
            </div>
          </div>
        </section>

        <section className="listing-content-card">
          <div className="listing-toolbar">
            <div>
              <h2>All Property Listings</h2>
              <p>Review property information and approval status.</p>
            </div>

            <div className="listing-controls">
              <div className="listing-search">
                <Search size={19} />
                <input
                  type="text"
                  placeholder="Search property, owner or location..."
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>

              <div className="listing-filter">
                <Filter size={17} />
                <select
                  value={filterStatus}
                  onChange={(e) => handleFilterChange(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="listing-empty-state">
              <XCircle size={28} />
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => fetchListings()}
                disabled={loading}
              >
                Try Again
              </button>
            </div>
          )}

          <div className="listing-table-wrapper">
            <table className="listing-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Owner</th>
                  <th>Location</th>
                  <th>Monthly Rent</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {!loading && !error && listings.map((listing) => (
                  <tr key={listing.id}>
                    <td>
                      <div className="listing-property-cell">
                        {listing.image ? (
                          <img
                            src={listing.image}
                            alt={listing.title}
                          />
                        ) : (
                          <div className="listing-image-placeholder">
                            <Building2 size={22} />
                          </div>
                        )}

                        <div>
                          <strong>{listing.title}</strong>
                          <span>{listing.type}</span>
                        </div>
                      </div>
                    </td>

                    <td>{listing.owner}</td>

                    <td>
                      <span className="listing-location">
                        <MapPin size={14} />
                        {listing.location}
                      </span>
                    </td>

                    <td className="listing-rent">
                      {formatRent(listing.rent)}
                    </td>

                    <td>
                      <span
                        className={`listing-status ${listing.status.toLowerCase()}`}
                      >
                        {listing.status}
                      </span>
                    </td>

                    <td>{listing.date}</td>

                    <td>
                      <div className="listing-actions">
                        <button
                          className="listing-view-btn"
                          title="View details"
                          aria-label={`View ${listing.title}`}
                          onClick={() => setSelectedListing(listing)}
                        >
                          <Eye size={17} />
                        </button>

                        {listing.status === "Pending" && (
                          <>
                            <button
                              className="listing-approve-btn"
                              title="Approve listing"
                              aria-label={`Approve ${listing.title}`}
                              disabled={actionLoading}
                              onClick={() =>
                                updateStatus(listing.id, "Approved")
                              }
                            >
                              <CheckCircle size={17} />
                            </button>

                            <button
                              className="listing-reject-btn"
                              title="Reject listing"
                              aria-label={`Reject ${listing.title}`}
                              disabled={actionLoading}
                              onClick={() =>
                                updateStatus(listing.id, "Rejected")
                              }
                            >
                              <XCircle size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loading && (
              <div className="listing-empty-state">
                <p>Loading property listings...</p>
              </div>
            )}

            {!loading && !error && listings.length === 0 && (
              <div className="listing-empty-state">
                <Building2 size={35} />
                <h3>No listings found</h3>
                <p>Try changing your search or status filter.</p>
              </div>
            )}
          </div>

          <div className="listing-table-footer">
            <span>
              Showing {listings.length} of {pagination.total} listings
            </span>

            <div className="listing-pagination">
              <button
                type="button"
                onClick={() => changePage(pagination.page - 1)}
                disabled={!pagination.has_prev || loading}
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <span>
                Page {pagination.page} of {Math.max(pagination.pages, 1)}
              </span>

              <button
                type="button"
                onClick={() => changePage(pagination.page + 1)}
                disabled={!pagination.has_next || loading}
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>

        <footer className="listing-page-footer">
          Roomie Admin Panel · Listing Management
        </footer>
      </div>

      {selectedListing && (
        <div
          className="listing-modal-overlay"
          onClick={() => setSelectedListing(null)}
        >
          <div
            className="listing-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="listing-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="listing-modal-header">
              <div>
                <p>PROPERTY REVIEW</p>
                <h2 id="listing-modal-title">Listing Details</h2>
              </div>

              <button
                className="listing-modal-close"
                aria-label="Close listing details"
                onClick={() => setSelectedListing(null)}
              >
                <X size={21} />
              </button>
            </div>

            {selectedListing.image ? (
              <img
                className="listing-modal-image"
                src={selectedListing.image}
                alt={selectedListing.title}
              />
            ) : (
              <div className="listing-modal-image listing-image-placeholder">
                <Building2 size={35} />
              </div>
            )}

            <div className="listing-modal-body">
              <div className="listing-modal-title-row">
                <h3>{selectedListing.title}</h3>
                <span
                  className={`listing-status ${selectedListing.status.toLowerCase()}`}
                >
                  {selectedListing.status}
                </span>
              </div>

              <p className="listing-modal-location">
                <MapPin size={16} />
                {selectedListing.location}
              </p>

              <div className="listing-modal-details">
                <div>
                  <span>Owner</span>
                  <strong>{selectedListing.owner}</strong>
                </div>

                <div>
                  <span>Owner Email</span>
                  <strong>{selectedListing.ownerEmail}</strong>
                </div>

                <div>
                  <span>Property Type</span>
                  <strong>{selectedListing.type}</strong>
                </div>

                <div>
                  <span>Monthly Rent</span>
                  <strong>{formatRent(selectedListing.rent)}</strong>
                </div>

                <div>
                  <span>Security Deposit</span>
                  <strong>{formatRent(selectedListing.deposit)}</strong>
                </div>

                <div>
                  <span>Bedrooms</span>
                  <strong>{selectedListing.bedrooms}</strong>
                </div>

                <div>
                  <span>Bathrooms</span>
                  <strong>{selectedListing.bathrooms}</strong>
                </div>

                <div>
                  <span>Area (sq. ft.)</span>
                  <strong>
                    {selectedListing.area ?? "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Listing Status</span>
                  <strong>{selectedListing.listingStatus}</strong>
                </div>

                <div>
                  <span>Available From</span>
                  <strong>
                    {selectedListing.availableFrom
                      ? formatDate(selectedListing.availableFrom)
                      : "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Submitted</span>
                  <strong>{selectedListing.date}</strong>
                </div>
              </div>

              <div className="listing-modal-description">
                <h4>Property Description</h4>
                <p>{selectedListing.description}</p>
              </div>

              {selectedListing.status === "Pending" && (
                <div className="listing-modal-actions">
                  <button
                    className="listing-modal-approve"
                    disabled={actionLoading}
                    onClick={() =>
                      updateStatus(selectedListing.id, "Approved")
                    }
                  >
                    <CheckCircle size={18} />
                    {actionLoading ? "Updating..." : "Approve Listing"}
                  </button>

                  <button
                    className="listing-modal-reject"
                    disabled={actionLoading}
                    onClick={() =>
                      updateStatus(selectedListing.id, "Rejected")
                    }
                  >
                    <XCircle size={18} />
                    {actionLoading ? "Updating..." : "Reject Listing"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ListingManagement;
