
import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Shield,
  Edit2,
  Save,
  X,
  Calendar,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/AdminProfile.css";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });
}

function AdminProfile() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [originalName, setOriginalName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/profile/", {
          signal: controller.signal
        });

        if (!response.data?.success || !response.data?.user) {
          throw new Error(
            response.data?.message || "Unable to fetch admin profile."
          );
        }

        const user = response.data.user;

        setProfile(user);
        setOriginalName(user.full_name || "");
        setNameInput(user.full_name || "");
      } catch (err) {
        if (
          err.name === "CanceledError" ||
          err.code === "ERR_CANCELED"
        ) {
          return;
        }

        setError(
          err.response?.data?.message ||
          err.message ||
          "Failed to load admin profile."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => controller.abort();
  }, []);

  const handleEdit = () => {
    setOriginalName(profile.full_name || "");
    setNameInput(profile.full_name || "");
    setError("");
    setMessage("");
    setEditing(true);
  };

  const handleCancel = () => {
    setNameInput(originalName);
    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleSave = async () => {
    const trimmedName = nameInput.trim();

    if (!trimmedName || trimmedName.length > 100) {
      setError("Full name must contain 1 to 100 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await api.put("/api/profile/", {
        full_name: trimmedName
      });

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to update admin profile."
        );
      }

      const updatedUser = response.data.user;

      setProfile((previousProfile) => ({
        ...previousProfile,
        ...(updatedUser || {}),
        full_name: updatedUser?.full_name || trimmedName
      }));

      setOriginalName(updatedUser?.full_name || trimmedName);
      setNameInput(updatedUser?.full_name || trimmedName);
      setEditing(false);

      setMessage(
        response.data.message || "Profile updated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to update admin profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-profile-page">
        <div className="admin-profile-main">
          <p>Loading admin profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="admin-profile-page">
        <div className="admin-profile-main">
          <div className="admin-profile-card">
            <div className="admin-profile-details">
              <AlertCircle size={28} />
              <h3>Unable to Load Profile</h3>
              <p>{error || "Admin profile information is unavailable."}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-profile-page">
      <div className="admin-profile-main">
        <div className="admin-profile-header">
          <div>
            <h1>My Profile</h1>
            <p>Manage your administrator account information.</p>
          </div>

          {!editing ? (
            <button
              className="profile-edit-btn"
              type="button"
              onClick={handleEdit}
            >
              <Edit2 size={17} />
              Edit Profile
            </button>
          ) : (
            <div className="profile-action-buttons">
              <button
                className="profile-save-btn"
                type="button"
                onClick={handleSave}
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                className="profile-cancel-btn"
                type="button"
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={17} />
                Cancel
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="review-success-message" role="alert">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className="review-success-message" role="status">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        <div className="admin-profile-card">
          <div className="admin-profile-banner"></div>

          <div className="admin-profile-info">
            <div className="admin-profile-avatar">
              <User size={42} />
            </div>

            <h2>{profile.full_name || "Admin"}</h2>

            <span className="admin-role-badge">
              <Shield size={14} />
              {profile.role || "Admin"}
            </span>

            <p>{profile.email || "Email not available"}</p>
          </div>

          <div className="admin-profile-details">
            <h3>Personal Information</h3>

            <div className="profile-details-grid">
              <div className="profile-detail-item">
                <label>Full Name</label>
                <div>
                  <User size={18} />
                  {editing ? (
                    <input
                      name="full_name"
                      value={nameInput}
                      onChange={(event) => setNameInput(event.target.value)}
                      maxLength={100}
                      autoComplete="name"
                    />
                  ) : (
                    <span>{profile.full_name || "Not available"}</span>
                  )}
                </div>
              </div>

              <div className="profile-detail-item">
                <label>Email Address</label>
                <div>
                  <Mail size={18} />
                  <span>{profile.email || "Not available"}</span>
                </div>
              </div>

              <div className="profile-detail-item">
                <label>Administrator Role</label>
                <div>
                  <Shield size={18} />
                  <span>{profile.role || "Not available"}</span>
                </div>
              </div>

              <div className="profile-detail-item">
                <label>Member Since</label>
                <div>
                  <Calendar size={18} />
                  <span>{formatDate(profile.created_at)}</span>
                </div>
              </div>

              <div className="profile-detail-item">
                <label>Account Status</label>
                <div>
                  <CheckCircle size={18} />
                  <span>
                    {profile.is_active === true
                      ? "Active"
                      : profile.is_active === false
                        ? "Inactive"
                        : "Not available"}
                  </span>
                </div>
              </div>

              <div className="profile-detail-item">
                <label>Email Verification</label>
                <div>
                  <Mail size={18} />
                  <span>
                    {profile.email_verified === true
                      ? "Verified"
                      : profile.email_verified === false
                        ? "Not Verified"
                        : "Not available"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminProfile;
