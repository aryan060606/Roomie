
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
    bio: "",
    roommate_age: "",
    course: "",
    preferred_environment: "",
    lifestyle: "",
    move_in_preference: "",
    smoking_preference: "",
    food_preference: "",
    interests: ""
  });
  const [roommateProfileExists, setRoommateProfileExists] = useState(false);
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
      let roommateProfile = null;

      try {
        const roommateResponse = await api.get("/api/profile/roommate");
        roommateProfile = roommateResponse.data?.profile || null;
      } catch (roommateError) {
        if (roommateError.response?.status !== 404) {
          throw roommateError;
        }
      }

      setRoommateProfileExists(Boolean(roommateProfile));
      setFormData({
        phone: profile.phone || "",
        gender: profile.gender || "",
        occupation: profile.occupation || "",
        preferred_location: profile.preferred_location || "",
        budget_min: profile.budget_min ?? "",
        budget_max: profile.budget_max ?? "",
        move_in_date: profile.move_in_date || "",
        bio: profile.bio || "",
        roommate_age: roommateProfile?.age ?? "",
        course: roommateProfile?.course || "",
        preferred_environment: roommateProfile?.preferred_environment || "",
        lifestyle: roommateProfile?.lifestyle || "",
        move_in_preference: roommateProfile?.move_in_preference || "",
        smoking_preference: roommateProfile?.smoking_preference || "",
        food_preference: roommateProfile?.food_preference || "",
        interests: Array.isArray(roommateProfile?.interests)
          ? roommateProfile.interests.join(", ")
          : ""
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

    if (
      formData.roommate_age !== "" &&
      (!Number.isInteger(Number(formData.roommate_age)) ||
        Number(formData.roommate_age) < 18 ||
        Number(formData.roommate_age) > 100)
    ) {
      newErrors.roommate_age = "Age must be between 18 and 100.";
    }

    if (formData.course.length > 150) {
      newErrors.course = "Course cannot exceed 150 characters.";
    }

    if (formData.preferred_environment.length > 150) {
      newErrors.preferred_environment = "Preferred environment cannot exceed 150 characters.";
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

    const roommatePayload = {
      age: formData.roommate_age === "" ? null : Number(formData.roommate_age),
      location: formData.preferred_location.trim() || null,
      occupation: formData.occupation.trim() || null,
      course: formData.course.trim() || null,
      monthly_budget:
        formData.budget_max !== ""
          ? Number(formData.budget_max)
          : formData.budget_min !== ""
            ? Number(formData.budget_min)
            : null,
      bio: formData.bio.trim() || null,
      preferred_environment: formData.preferred_environment.trim() || null,
      lifestyle: formData.lifestyle || null,
      move_in_preference: formData.move_in_preference || null,
      smoking_preference: formData.smoking_preference || null,
      food_preference: formData.food_preference || null,
      interests: formData.interests.trim()
        ? [...new Set(formData.interests.split(",").map((item) => item.trim()).filter(Boolean))]
        : []
    };

    setSaving(true);

    try {
      await api.put("/api/profile/", payload);

      try {
        if (roommateProfileExists) {
          await api.put("/api/profile/roommate", roommatePayload);
        } else {
          await api.post("/api/profile/roommate", roommatePayload);
          setRoommateProfileExists(true);
        }
      } catch (roommateError) {
        setSaveError(
          `Your personal profile was saved, but roommate preferences could not be saved. ${roommateError.response?.data?.message || "Please try again."}`
        );
        return;
      }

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
          <h2>Roommate Preferences</h2>
          <p>Tell potential roommates about your lifestyle and the environment you prefer.</p>

          <div className="edit-tenant-profile-grid">
            <div className="edit-tenant-field">
              <label htmlFor="roommate_age">Age</label>
              <input
                id="roommate_age"
                name="roommate_age"
                type="number"
                min="18"
                max="100"
                value={formData.roommate_age}
                onChange={handleChange}
                placeholder="Enter your age"
              />
              {errors.roommate_age && <span className="edit-tenant-error">{errors.roommate_age}</span>}
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="course">Course / Field of Study</label>
              <input
                id="course"
                name="course"
                value={formData.course}
                onChange={handleChange}
                maxLength="150"
                placeholder="e.g. Computer Science"
              />
              {errors.course && <span className="edit-tenant-error">{errors.course}</span>}
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="preferred_environment">Preferred Environment</label>
              <select
                id="preferred_environment"
                name="preferred_environment"
                value={formData.preferred_environment}
                onChange={handleChange}
              >
                <option value="">Select preferred environment</option>
                <option value="Quiet and peaceful">Quiet and peaceful</option>
                <option value="Social and friendly">Social and friendly</option>
                <option value="Balanced">Balanced</option>
                <option value="Study focused">Study focused</option>
              </select>
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="lifestyle">Lifestyle</label>
              <select id="lifestyle" name="lifestyle" value={formData.lifestyle} onChange={handleChange}>
                <option value="">Select lifestyle</option>
                <option value="Early Bird">Early Bird</option>
                <option value="Night Owl">Night Owl</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="move_in_preference">Move-in Preference</label>
              <select id="move_in_preference" name="move_in_preference" value={formData.move_in_preference} onChange={handleChange}>
                <option value="">Select move-in preference</option>
                <option value="Immediately">Immediately</option>
                <option value="Within 1 month">Within 1 month</option>
                <option value="Within 2-3 months">Within 2-3 months</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="smoking_preference">Smoking Preference</label>
              <select id="smoking_preference" name="smoking_preference" value={formData.smoking_preference} onChange={handleChange}>
                <option value="">Select smoking preference</option>
                <option value="Non-smoker">Non-smoker</option>
                <option value="Smoker">Smoker</option>
                <option value="No preference">No preference</option>
              </select>
            </div>

            <div className="edit-tenant-field">
              <label htmlFor="food_preference">Food Preference</label>
              <select id="food_preference" name="food_preference" value={formData.food_preference} onChange={handleChange}>
                <option value="">Select food preference</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-vegetarian">Non-vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Eggetarian">Eggetarian</option>
                <option value="No preference">No preference</option>
              </select>
            </div>

            <div className="edit-tenant-field edit-tenant-full-width">
              <label htmlFor="interests">Interests</label>
              <input
                id="interests"
                name="interests"
                value={formData.interests}
                onChange={handleChange}
                placeholder="e.g. Reading, music, travelling (separate with commas)"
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
