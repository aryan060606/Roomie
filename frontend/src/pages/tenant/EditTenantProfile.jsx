
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import "../../styles/edit-tenant-profile.css";

function EditTenantProfile() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    phone: "",
    gender: "",
    occupation: "",
    preferred_location: "",
    budget_min: "",
    budget_max: "",
    move_in_date: "",
    bio: ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  const loadProfile = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const response = await api.get("/api/profile/");
      const { user: userData, profile } = response.data;

      setUser(userData);
      setFormData({
        phone: profile.phone || "",
        gender: profile.gender || "",
        occupation: profile.occupation || "",
        preferred_location: profile.preferred_location || "",
        budget_min: profile.budget_min ?? "",
        budget_max: profile.budget_max ?? "",
        move_in_date: profile.move_in_date || "",
        bio: profile.bio || ""
      });
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
          "Unable to load your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ""
    }));

    setSaved(false);
    setSaveError("");
  };

  const validateForm = () => {
    const newErrors = {};

    const phoneDigits = formData.phone.replace(/\D/g, "");

    if (formData.phone.trim() && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      newErrors.phone = "Phone number must contain 7 to 15 digits.";
    }

    if (
      formData.budget_min !== "" &&
      (!Number.isFinite(Number(formData.budget_min)) ||
        Number(formData.budget_min) < 0)
    ) {
      newErrors.budget_min = "Enter a valid non-negative minimum budget.";
    }

    if (
      formData.budget_max !== "" &&
      (!Number.isFinite(Number(formData.budget_max)) ||
        Number(formData.budget_max) < 0)
    ) {
      newErrors.budget_max = "Enter a valid non-negative maximum budget.";
    }

    if (
      formData.budget_min !== "" &&
      formData.budget_max !== "" &&
      Number(formData.budget_min) > Number(formData.budget_max)
    ) {
      newErrors.budget_max = "Maximum budget cannot be less than minimum budget.";
    }

    if (formData.bio.length > 5000) {
      newErrors.bio = "Introduction cannot exceed 5000 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaved(false);
    setSaveError("");

    if (!validateForm()) return;

    const payload = {
      phone: formData.phone.trim()
        ? formData.phone.replace(/\D/g, "")
        : null,
      gender: formData.gender || null,
      occupation: formData.occupation.trim() || null,
      preferred_location: formData.preferred_location.trim() || null,
      budget_min:
        formData.budget_min === "" ? null : Number(formData.budget_min),
      budget_max:
        formData.budget_max === "" ? null : Number(formData.budget_max),
      move_in_date: formData.move_in_date || null,
      bio: formData.bio.trim() || null
    };

    setSaving(true);

    try {
      const response = await api.put("/api/profile/", payload);
      setSaved(true);
      setSaveError("");
    } catch (error) {
      setSaveError(
        error.response?.data?.message ||
          "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="edit-tenant-profile-page">
        <div className="edit-tenant-state">
          <div className="edit-tenant-spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="edit-tenant-profile-page">
        <div className="edit-tenant-state edit-tenant-state-error">
          <p>{loadError}</p>
          <button
            type="button"
            className="edit-tenant-save-btn"
            onClick={loadProfile}
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="edit-tenant-profile-page">
      <div className="edit-tenant-profile-heading">
        <div>
          <span className="edit-tenant-profile-eyebrow">ACCOUNT SETTINGS</span>
          <h1>Edit Profile</h1>
          <p>Update your personal details and living preferences.</p>
        </div>

        <Link to="/tenant/profile" className="edit-tenant-profile-back">
          Back to Profile
        </Link>
      </div>

      <form className="edit-tenant-profile-card" onSubmit={handleSubmit}>
        <div className="edit-tenant-profile-section">
          <h2>Personal Information</h2>
          <p>Keep your contact and personal details up to date.</p>

          <div className="edit-tenant-profile-grid">
            <div className="edit-tenant-field">
              <label htmlFor="full_name">Full Name</label>
              <input
                id="full_name"
                value={user?.full_name || ""}
                readOnly
                className="edit-tenant-readonly"
              />
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={user?.email || ""}
                readOnly
                className="edit-tenant-readonly"
              />
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />
              {errors.phone && (
                <span className="edit-tenant-error">{errors.phone}</span>
              )}
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="occupation">Occupation</label>
              <select
                id="occupation"
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
              >
                <option value="">Select occupation</option>
                <option value="Student">Student</option>
                <option value="Working Professional">
                  Working Professional
                </option>
                <option value="Self Employed">Self Employed</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="preferred_location">
                Preferred Location
              </label>
              <input
                id="preferred_location"
                name="preferred_location"
                value={formData.preferred_location}
                onChange={handleChange}
                placeholder="Enter your preferred location"
              />
            </div>
          </div>
        </div>

        <div className="edit-tenant-profile-section">
          <h2>Living Preferences</h2>
          <p>Set your preferred monthly budget and move-in date.</p>

          <div className="edit-tenant-profile-grid">
            <div className="edit-tenant-field">
              <label htmlFor="budget_min">Minimum Monthly Budget (₹)</label>
              <input
                id="budget_min"
                name="budget_min"
                type="number"
                min="0"
                step="0.01"
                value={formData.budget_min}
                onChange={handleChange}
                placeholder="Enter minimum budget"
              />
              {errors.budget_min && (
                <span className="edit-tenant-error">
                  {errors.budget_min}
                </span>
              )}
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="budget_max">Maximum Monthly Budget (₹)</label>
              <input
                id="budget_max"
                name="budget_max"
                type="number"
                min="0"
                step="0.01"
                value={formData.budget_max}
                onChange={handleChange}
                placeholder="Enter maximum budget"
              />
              {errors.budget_max && (
                <span className="edit-tenant-error">
                  {errors.budget_max}
                </span>
              )}
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="move_in_date">Preferred Move-in Date</label>
              <input
                id="move_in_date"
                name="move_in_date"
                type="date"
                value={formData.move_in_date}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="edit-tenant-profile-section">
          <h2>About Me</h2>
          <p>Introduce yourself to potential roommates and property owners.</p>

          <div className="edit-tenant-field">
            <label htmlFor="bio">Short Introduction</label>
            <textarea
              id="bio"
              name="bio"
              rows="5"
              maxLength="5000"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us a little about yourself..."
            />
            <span className="edit-tenant-character-count">
              {formData.bio.length}/5000 characters
            </span>
            {errors.bio && (
              <span className="edit-tenant-error">{errors.bio}</span>
            )}
          </div>
        </div>

        {saved && (
          <div className="edit-tenant-success" role="status">
            Your profile has been updated successfully.
          </div>
        )}

        {saveError && (
          <div className="edit-tenant-form-error" role="alert">
            {saveError}
          </div>
        )}

        <div className="edit-tenant-profile-actions">
          <Link to="/tenant/profile" className="edit-tenant-cancel-btn">
            Cancel
          </Link>
          <button
            type="submit"
            className="edit-tenant-save-btn"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </main>
  );
}

export default EditTenantProfile;
