
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import "../../styles/tenant-profile.css";

function TenantProfile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/profile/");

        setUser(response.data.user);
        setProfile(response.data.profile);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your profile. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not provided";

    const parts = date.split("-");

    if (parts.length !== 3) return date;

    const formattedDate = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );

    return formattedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  };

  const formatBudget = () => {
    const minimum = profile.budget_min;
    const maximum = profile.budget_max;

    if (minimum == null && maximum == null) {
      return "Not provided";
    }

    const formatAmount = (amount) =>
      `₹${Number(amount).toLocaleString("en-IN")}`;

    if (minimum != null && maximum != null) {
      return `${formatAmount(minimum)} - ${formatAmount(maximum)}`;
    }

    if (minimum != null) {
      return `From ${formatAmount(minimum)}`;
    }

    return `Up to ${formatAmount(maximum)}`;
  };

  const getInitials = (name) => {
    if (!name) return "T";

    return name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  if (loading) {
    return (
      <main className="tenant-profile-page">
        <div className="tenant-profile-state">
          <div className="tenant-profile-loader"></div>
          <p>Loading your profile...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="tenant-profile-page">
        <div className="tenant-profile-state tenant-profile-error">
          <h2>Unable to Load Profile</h2>
          <p>{error}</p>
          <button
            type="button"
            className="tenant-profile-retry"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
          <Link to="/tenant/dashboard">Back to Dashboard</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="tenant-profile-page">
      <div className="tenant-profile-heading">
        <div>
          <span className="tenant-profile-eyebrow">MY ACCOUNT</span>
          <h1>My Profile</h1>
          <p>View your personal information and living preferences.</p>
        </div>

        <Link to="/tenant/edit-profile" className="tenant-profile-edit-btn">
          Edit Profile
        </Link>
      </div>

      <section className="tenant-profile-card">
        <div className="tenant-profile-cover"></div>

        <div className="tenant-profile-main">
          <div className="tenant-profile-avatar">
            {getInitials(user.full_name)}
          </div>

          <div className="tenant-profile-identity">
            <h2>{user.full_name}</h2>
            <p>{profile.occupation || "Occupation not provided"}</p>
            <span>
              {profile.preferred_location || "Location not provided"}
            </span>
          </div>

          <span className="tenant-profile-status">Tenant Account</span>
        </div>

        <div className="tenant-profile-content">
          <section className="tenant-profile-section">
            <h3>About Me</h3>
            <p className="tenant-profile-about">
              {profile.bio || "No introduction added yet."}
            </p>
          </section>

          <section className="tenant-profile-section">
            <h3>Personal Information</h3>

            <div className="tenant-profile-info-grid">
              <div className="tenant-profile-info-item">
                <span>Full Name</span>
                <strong>{user.full_name}</strong>
              </div>

              <div className="tenant-profile-info-item">
                <span>Email Address</span>
                <strong>{user.email}</strong>
              </div>

              <div className="tenant-profile-info-item">
                <span>Phone Number</span>
                <strong>{profile.phone || "Not provided"}</strong>
              </div>

              <div className="tenant-profile-info-item">
                <span>Occupation</span>
                <strong>{profile.occupation || "Not provided"}</strong>
              </div>

              <div className="tenant-profile-info-item">
                <span>Preferred Location</span>
                <strong>
                  {profile.preferred_location || "Not provided"}
                </strong>
              </div>
            </div>
          </section>

          <section className="tenant-profile-section">
            <h3>Living Preferences</h3>

            <div className="tenant-profile-info-grid">
              <div className="tenant-profile-info-item">
                <span>Monthly Budget</span>
                <strong>{formatBudget()}</strong>
              </div>

              <div className="tenant-profile-info-item">
                <span>Preferred Move-in Date</span>
                <strong>{formatDate(profile.move_in_date)}</strong>
              </div>
            </div>
          </section>
        </div>

        <div className="tenant-profile-footer">
          <Link to="/tenant/dashboard">Back to Dashboard</Link>
          <Link
            to="/tenant/edit-profile"
            className="tenant-profile-footer-edit"
          >
            Update Information
          </Link>
        </div>
      </section>
    </main>
  );
}

export default TenantProfile;
