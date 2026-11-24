
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Image,
  Save,
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/EditOwnerProfile.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const initialProfile = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  business_name: "",
  image: "",
  bio: "",
};

function EditOwnerProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/profile/");
        const data = response.data;

        if (!data.success || data.user?.role !== "owner") {
          throw new Error("Unable to load owner profile.");
        }

        const profileData = data.profile || {};

        let imageUrl = profileData.profile_image_url || "";

        if (imageUrl && !imageUrl.startsWith("http")) {
          imageUrl = `${API_BASE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
        }

        setProfile({
          name: data.user.full_name || "",
          email: data.user.email || "",
          phone: profileData.phone || "",
          address: profileData.address || "",
          city: profileData.city || "",
          state: profileData.state || "",
          business_name: profileData.business_name || "",
          image: imageUrl,
          bio: profileData.bio || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setSuccess(false);
      setError("");

      const payload = {
        phone: profile.phone.replace(/\D/g, ""),
        address: profile.address.trim(),
        city: profile.city.trim(),
        state: profile.state.trim(),
        business_name: profile.business_name.trim(),
        bio: profile.bio.trim(),
        profile_image_url: profile.image.trim(),
      };

      if (payload.phone.length < 7 || payload.phone.length > 15) {
        setError("Phone number must contain 7 to 15 digits.");
        setSaving(false);
        return;
      }

      const response = await api.put("/api/profile/", payload);

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Unable to update your profile."
        );
      }

      setSuccess(true);

      setTimeout(() => {
        navigate("/owner/profile");
      }, 800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-owner-main">
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="edit-owner-main">
      <button
        type="button"
        className="edit-owner-back"
        onClick={() => navigate("/owner/profile")}
      >
        <ArrowLeft size={18} />
        Back to Profile
      </button>

      <header className="edit-owner-header">
        <p>OWNER WORKSPACE</p>
        <h1>Edit Profile</h1>
        <span>Update your personal and contact information.</span>
      </header>

      <form
        className="edit-owner-form"
        onSubmit={handleSubmit}
      >
        <div className="edit-owner-section">
          <div className="edit-owner-section-heading">
            <User size={20} />
            <h2>Personal Information</h2>
          </div>

          <div className="edit-owner-avatar-section">
            {profile.image ? (
              <img
                src={profile.image}
                alt="Profile"
                className="edit-owner-avatar"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="edit-owner-avatar">
                {profile.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <h3>Profile Picture</h3>
              <p>Paste an image URL below to update your picture.</p>
            </div>
          </div>

          <div className="edit-owner-field">
            <label>Profile Image URL</label>

            <div className="edit-owner-input">
              <Image size={18} />

              <input
                type="url"
                name="image"
                value={profile.image}
                onChange={handleChange}
                placeholder="Enter image URL"
              />
            </div>
          </div>

          <div className="edit-owner-fields-grid">
            <div className="edit-owner-field">
              <label>Full Name</label>

              <div className="edit-owner-input">
                <User size={18} />

                <input
                  type="text"
                  value={profile.name}
                  readOnly
                />
              </div>
            </div>

            <div className="edit-owner-field">
              <label>Email Address</label>

              <div className="edit-owner-input">
                <Mail size={18} />

                <input
                  type="email"
                  value={profile.email}
                  readOnly
                />
              </div>
            </div>

            <div className="edit-owner-field">
              <label>Phone Number</label>

              <div className="edit-owner-input">
                <Phone size={18} />

                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>
            </div>

            <div className="edit-owner-field">
              <label>Business Name</label>

              <div className="edit-owner-input">
                <Briefcase size={18} />

                <input
                  type="text"
                  name="business_name"
                  value={profile.business_name}
                  onChange={handleChange}
                  placeholder="Enter business name"
                />
              </div>
            </div>

            <div className="edit-owner-field">
              <label>Address</label>

              <div className="edit-owner-input">
                <MapPin size={18} />

                <input
                  type="text"
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  placeholder="Enter address"
                />
              </div>
            </div>

            <div className="edit-owner-field">
              <label>City</label>

              <div className="edit-owner-input">
                <MapPin size={18} />

                <input
                  type="text"
                  name="city"
                  value={profile.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                />
              </div>
            </div>

            <div className="edit-owner-field">
              <label>State</label>

              <div className="edit-owner-input">
                <MapPin size={18} />

                <input
                  type="text"
                  name="state"
                  value={profile.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                />
              </div>
            </div>
          </div>

          <div className="edit-owner-field edit-owner-bio">
            <label>About Me</label>

            <textarea
              name="bio"
              value={profile.bio}
              onChange={handleChange}
              rows="5"
              placeholder="Write something about yourself..."
            />
          </div>
        </div>

        {error && (
          <div className="edit-owner-error">
            {error}
          </div>
        )}

        {success && (
          <div className="edit-owner-success">
            Profile updated successfully!
          </div>
        )}

        <div className="edit-owner-actions">
          <button
            type="button"
            className="edit-owner-cancel"
            onClick={() => navigate("/owner/profile")}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="edit-owner-save"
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

export default EditOwnerProfile;
