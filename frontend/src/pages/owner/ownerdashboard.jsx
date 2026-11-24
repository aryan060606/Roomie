import React, { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

import {
  Building2,
  CheckCircle2,
  Users,
  MessageSquare,
  Plus,
  ArrowUpRight,
  MapPin,
  BedDouble,
  Bath,
  MoreHorizontal,
  RefreshCw
} from "lucide-react";

import { api } from "../../services/api";
import "../../styles/OwnerDashboard.css";

const statConfig = [
  {
    title: "Total Properties",
    key: "total_properties",
    description: "Properties listed",
    icon: Building2
  },
  {
    title: "Active Listings",
    key: "active_listings",
    description: "Currently available",
    icon: CheckCircle2
  },
  {
    title: "Applications",
    key: "total_applications",
    description: "Applications received",
    icon: Users
  },
  {
    title: "Enquiries",
    key: "total_enquiries",
    description: "Active conversations",
    icon: MessageSquare
  }
];

const formatCurrency = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Rent not available";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
};
const fallbackImage =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85";

const getPropertyImage = (image) => {
  if (!image) return fallbackImage;

  return image.startsWith("http")
    ? image
    : `${import.meta.env.VITE_API_BASE_URL}${image}`;
};
const formatDate = (value) => {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getInitials = (name) => {
  if (!name) {
    return "T";
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const getPropertyStatus = (property) => {
  if (
    property.listing_status === "Published" &&
    property.approval_status === "Approved"
  ) {
    return {
      label: "Active",
      className: "active"
    };
  }

  if (property.approval_status === "Rejected") {
    return {
      label: "Rejected",
      className: "rejected"
    };
  }

  if (property.listing_status === "Draft") {
    return {
      label: "Draft",
      className: "draft"
    };
  }

  return {
    label: property.approval_status === "Pending"
      ? "Pending Approval"
      : property.listing_status || "Inactive",
    className: "pending"
  };
};

const getApplicationStatus = (status) => {
  const normalized = (status || "Pending").toLowerCase();

  if (normalized === "accepted") {
    return {
      label: "Accepted",
      className: "accepted"
    };
  }

  if (normalized === "rejected") {
    return {
      label: "Rejected",
      className: "rejected"
    };
  }

  return {
    label: status || "Pending",
    className: "pending"
  };
};

function OwnerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/api/properties/owner/dashboard");
      const data = response.data;

      if (!data?.success) {
        throw new Error(data?.message || "Unable to load dashboard data.");
      }

      setDashboard(data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to load your dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = statConfig.map((stat) => ({
    ...stat,
    value: dashboard?.stats?.[stat.key] ?? 0,
    description:
      stat.key === "total_applications"
        ? `${dashboard?.stats?.pending_applications ?? 0} pending review`
        : stat.description
  }));

  const properties = dashboard?.recent_properties || [];
  const applications = dashboard?.recent_applications || [];

  return (
    <div className="owner-dashboard">
      <header className="owner-dashboard-header">
        <div>
          <p className="dashboard-eyebrow">
            OWNER WORKSPACE
          </p>

          <h1>
            Welcome back, Owner! 👋
          </h1>

          <p className="dashboard-subtitle">
            Here's what's happening with your properties today.
          </p>
        </div>

        <div className="owner-header-actions">
          <NavLink
            to="/owner/messages"
            className="notification-btn"
            aria-label="Messages"
          >
            <MessageSquare size={20} />
          </NavLink>

          <NavLink
            to="/owner/profile"
            className="owner-avatar"
            aria-label="My Profile"
          >
            O
          </NavLink>
        </div>
      </header>

      {error && (
        <div className="owner-dashboard-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={fetchDashboard}>
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      <section className="owner-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="owner-stat-card" key={stat.title}>
              <div className="stat-card-top">
                <div className="stat-icon">
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="stat-arrow"
                />
              </div>

              <h2>
                {loading ? "—" : stat.value}
              </h2>

              <p className="stat-title">
                {stat.title}
              </p>

              <p className="stat-description">
                {loading ? "Loading..." : stat.description}
              </p>
            </div>
          );
        })}
      </section>

      <section className="owner-section">
        <div className="owner-section-heading">
          <div>
            <h2>My Properties</h2>

            <p>
              Manage and monitor your property listings.
            </p>
          </div>

          <NavLink
            to="/owner/properties"
            className="view-all-btn"
          >
            View All
            <ArrowUpRight size={16} />
          </NavLink>
        </div>

        {loading ? (
          <div className="owner-dashboard-state">
            Loading your properties...
          </div>
        ) : properties.length === 0 ? (
          <div className="owner-dashboard-state">
            <Building2 size={28} />
            <h3>No properties yet</h3>
            <p>Your properties will appear here after you add a listing.</p>
            <NavLink to="/owner/add-property" className="manage-property-btn">
              Add Your First Property
            </NavLink>
          </div>
        ) : (
          <div className="property-grid">
            {properties.map((property) => {
              const status = getPropertyStatus(property);
              const location = [property.city, property.state]
                .filter(Boolean)
                .join(", ");

              return (
                <article
                  className="owner-property-card"
                  key={property.id}
                >
                  <div className="property-image-wrapper">
  <img
    src={getPropertyImage(property.primary_image)}
    alt={property.title || "Property"}
    onError={(event) => {
      event.currentTarget.onerror = null;
      event.currentTarget.src = fallbackImage;
    }}
  />

  <span className={`property-status ${status.className}`}>
    {status.label}
  </span>

  <NavLink
    to="/owner/properties"
    className="property-more-btn"
    aria-label={`Manage ${property.title}`}
  >
    <MoreHorizontal size={20} />
  </NavLink>
</div>

                  <div className="property-card-content">
                    <h3>{property.title}</h3>

                    <p className="property-location">
                      <MapPin size={15} />
                      {location || "Location not available"}
                    </p>

                    <div className="property-features">
                      <span>
                        <BedDouble size={15} />
                        {property.bedrooms ?? "—"} Bedrooms
                      </span>

                      <span>
                        <Bath size={15} />
                        {property.bathrooms ?? "—"} Bathrooms
                      </span>
                    </div>

                    <div className="property-card-footer">
                      <div>
                        <strong>{formatCurrency(property.rent)}</strong>
                        <span>/month</span>
                      </div>

                      <NavLink
                        to="/owner/properties"
                        className="manage-property-btn"
                      >
                        Manage
                      </NavLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="owner-section applications-section">
        <div className="owner-section-heading">
          <div>
            <h2>Recent Applications</h2>

            <p>
              Keep track of people interested in your properties.
            </p>
          </div>

          <NavLink
            to="/owner/applicants"
            className="view-all-btn"
          >
            View All
            <ArrowUpRight size={16} />
          </NavLink>
        </div>

        {loading ? (
          <div className="owner-dashboard-state">
            Loading recent applications...
          </div>
        ) : applications.length === 0 ? (
          <div className="owner-dashboard-state">
            <Users size={28} />
            <h3>No applications yet</h3>
            <p>New applications for your properties will appear here.</p>
          </div>
        ) : (
          <div className="applications-table-wrapper">
            <table className="applications-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Property</th>
                  <th>Applied On</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => {
                  const status = getApplicationStatus(application.status);

                  return (
                    <tr key={application.id}>
                      <td>
                        <div className="applicant-info">
                          <div className="applicant-avatar">
                            {getInitials(application.tenant_name)}
                          </div>

                          <strong>
                            {application.tenant_name || "Tenant"}
                          </strong>
                        </div>
                      </td>

                      <td>
                        {application.property_title || "Property"}
                      </td>

                      <td>
                        {formatDate(application.created_at)}
                      </td>

                      <td>
                        <span className={`application-status ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="owner-quick-actions">
        <div>
          <h2>
            Ready to list another property?
          </h2>

          <p>
            Reach more potential tenants by adding a new listing.
          </p>
        </div>

        <NavLink
          to="/owner/add-property"
          className="quick-add-btn"
        >
          <Plus size={18} />
          Add Property
        </NavLink>
      </section>
    </div>
  );
}

export default OwnerDashboard;