
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  User,
  Building2,
  Ban,
  CheckCircle,
  Clock
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/UserDetails.css";

function formatDate(dateValue) {
  if (!dateValue) return "Not available";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function getUserRole(role) {
  if (!role) return "Unknown";

  if (role.toLowerCase() === "owner") return "Property Owner";

  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/api/admin/users/${id}`);
      const result = response.data?.data;

      if (!response.data?.success || !result?.success || !result.user) {
        throw new Error(
          response.data?.message || "Failed to fetch user details."
        );
      }

      setUser(result.user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load user details."
      );
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const toggleStatus = async () => {
    if (!user) return;

    try {
      setActionLoading(true);
      setError("");

      const response = await api.put(
        `/api/admin/users/${user.id}/status`,
        {
          is_active: !user.is_active
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to update user status."
        );
      }

      await fetchUserDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to update user status."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const isOwner = user?.role?.toLowerCase() === "owner";
  const isActive = user?.is_active;

  if (loading) {
    return (
      <div className="user-details-main">
        <p>Loading user details...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="user-details-main">
        <div className="user-details-not-found">
          <h2>User not found</h2>
          <p>{error || "The user you are looking for does not exist."}</p>
          <button
            className="user-details-back"
            onClick={() => navigate("/admin/users")}
          >
            <ArrowLeft size={18} />
            Back to Users
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-details-main">
      <button
        className="user-details-back"
        onClick={() => navigate("/admin/users")}
      >
        <ArrowLeft size={18} />
        Back to User Management
      </button>

      {error && (
        <div role="alert">
          {error}
        </div>
      )}

      <header className="user-details-header">
        <div>
          <p className="user-details-eyebrow">ADMIN WORKSPACE</p>
          <h1>User Details</h1>
          <p>View and manage registered user information.</p>
        </div>

        <span
          className={`user-details-status ${
            isActive ? "active" : "suspended"
          }`}
        >
          {isActive ? "Active" : "Suspended"}
        </span>
      </header>

      <section className="user-details-profile-card">
        <div className="user-details-avatar">
          {(user.full_name || "U").charAt(0).toUpperCase()}
        </div>

        <div className="user-details-profile-info">
          <h2>{user.full_name || "Unknown User"}</h2>
          <p>{getUserRole(user.role)} Account</p>
          <span>
            <Calendar size={15} />
            Joined {formatDate(user.created_at)}
          </span>
        </div>

        <button
          type="button"
          className={
            isActive
              ? "user-details-suspend"
              : "user-details-activate"
          }
          onClick={toggleStatus}
          disabled={actionLoading}
          aria-label={
            isActive ? "Suspend user" : "Reactivate user"
          }
        >
          {actionLoading ? (
            "Please wait..."
          ) : isActive ? (
            <>
              <Ban size={17} />
              Suspend User
            </>
          ) : (
            <>
              <CheckCircle size={17} />
              Reactivate User
            </>
          )}
        </button>
      </section>

      <div className="user-details-grid">
        <section className="user-details-card">
          <div className="user-details-section-title">
            <User size={19} />
            <h3>Personal Information</h3>
          </div>

          <div className="user-details-info-list">
            <div>
              <Mail size={18} />
              <span>
                <small>Email Address</small>
                <strong>{user.email || "Not available"}</strong>
              </span>
            </div>

            <div>
              <Phone size={18} />
              <span>
                <small>Phone Number</small>
                <strong>Not available</strong>
              </span>
            </div>

            <div>
              <MapPin size={18} />
              <span>
                <small>Location</small>
                <strong>Not available</strong>
              </span>
            </div>

            <div>
              <ShieldCheck size={18} />
              <span>
                <small>Account Role</small>
                <strong>{getUserRole(user.role)}</strong>
              </span>
            </div>
          </div>

          <div className="user-details-bio">
            <h4>About User</h4>
            <p>Profile information is not available.</p>
          </div>

          <div className="user-details-bio">
            <h4>Email Verification</h4>
            <p>
              {user.email_verified ? "Verified" : "Not verified"}
            </p>
          </div>
        </section>

        <section className="user-details-card">
          <div className="user-details-section-title">
            <Clock size={19} />
            <h3>Account Activity</h3>
          </div>

          <div className="user-details-activity">
            <div className="user-details-activity-item">
              <div className="user-details-activity-dot" />
              <div>
                <strong>Account created</strong>
                <p>{formatDate(user.created_at)}</p>
              </div>
            </div>

            <div className="user-details-activity-item">
              <div className="user-details-activity-dot" />
              <div>
                <strong>Account last updated</strong>
                <p>{formatDate(user.updated_at)}</p>
              </div>
            </div>
          </div>

          <div className="user-details-last-active">
            <span>Last Active</span>
            <strong>Not available</strong>
          </div>
        </section>
      </div>

      {isOwner && (
        <section className="user-details-card user-details-properties">
          <div className="user-details-section-title">
            <Building2 size={19} />
            <h3>Properties Listed</h3>
          </div>

          <p>Property information is not available in this user details API.</p>
        </section>
      )}

      <footer className="user-details-footer">
        Roomie Admin Panel · User Details
      </footer>
    </div>
  );
}

export default UserDetails;
