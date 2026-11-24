
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Edit,
  Briefcase,
  ShieldCheck,
} from "lucide-react";

import { api } from "../../services/api";
import "../../styles/OwnerProfile.css";

function OwnerProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/profile/");
        const data = response.data;

        const user = data?.user || {};
        const ownerProfile = data?.profile || {};

        if (user.role !== "owner") {
          throw new Error("This profile is not an owner account.");
        }

        const location = [
          ownerProfile.address,
          ownerProfile.city,
          ownerProfile.state,
        ]
          .filter(Boolean)
          .join(", ");

        const imageUrl = ownerProfile.profile_image_url
          ? ownerProfile.profile_image_url.startsWith("http")
            ? ownerProfile.profile_image_url
            : `${import.meta.env.VITE_API_BASE_URL}${ownerProfile.profile_image_url.startsWith("/") ? "" : "/"}${ownerProfile.profile_image_url}`
          : "";

        if (isMounted) {
          setProfile({
            name: user.full_name || "Not provided",
            email: user.email || "Not provided",
            phone: ownerProfile.phone || "Not provided",
            location: location || "Not provided",
            businessName: ownerProfile.business_name || "Not provided",
            bio: ownerProfile.bio || "No bio added yet.",
            image: imageUrl,
            joined: "Not available",
          });
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load your profile."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleEdit = () => {
    navigate("/owner/edit-profile");
  };

  const getInitials = (name) => {
    return (name || "Owner")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  if (loading) {
    return (
      <div className="owner-profile-main">
        <div className="owner-profile-loading">
          Loading your profile...
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="owner-profile-main">
        <div className="owner-profile-loading">
          <h2>Unable to Load Profile</h2>
          <p>{error || "Please try again later."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="owner-profile-main">
      <header className="owner-profile-header">
        <div>
          <p className="owner-profile-eyebrow">OWNER WORKSPACE</p>
          <h1>My Profile</h1>
          <p>View and manage your personal account information.</p>
        </div>

        <button
          className="owner-profile-edit-btn"
          onClick={handleEdit}
        >
          <Edit size={17} />
          Edit Profile
        </button>
      </header>

      <section className="owner-profile-card">
        <div className="owner-profile-cover"></div>

        <div className="owner-profile-main-info">
          {profile.image ? (
            <img
              src={profile.image}
              alt={profile.name}
              className="owner-profile-avatar"
            />
          ) : (
            <div className="owner-profile-avatar owner-profile-avatar-fallback">
              {getInitials(profile.name)}
            </div>
          )}

          <div className="owner-profile-name">
            <h2>{profile.name}</h2>

            <p>
              <ShieldCheck size={15} />
              Property Owner
            </p>
          </div>
        </div>

        <div className="owner-profile-bio">
          <h3>About Me</h3>
          <p>{profile.bio}</p>
        </div>
      </section>

      <section className="owner-profile-details">
        <div className="owner-profile-section-heading">
          <User size={20} />
          <h2>Personal Information</h2>
        </div>

        <div className="owner-profile-grid">
          <div className="owner-profile-detail-item">
            <div className="owner-profile-detail-icon">
              <User size={19} />
            </div>

            <div>
              <span>Full Name</span>
              <p>{profile.name}</p>
            </div>
          </div>

          <div className="owner-profile-detail-item">
            <div className="owner-profile-detail-icon">
              <Mail size={19} />
            </div>

            <div>
              <span>Email Address</span>
              <p>{profile.email}</p>
            </div>
          </div>

          <div className="owner-profile-detail-item">
            <div className="owner-profile-detail-icon">
              <Phone size={19} />
            </div>

            <div>
              <span>Phone Number</span>
              <p>{profile.phone}</p>
            </div>
          </div>

          <div className="owner-profile-detail-item">
            <div className="owner-profile-detail-icon">
              <MapPin size={19} />
            </div>

            <div>
              <span>Location</span>
              <p>{profile.location}</p>
            </div>
          </div>

          <div className="owner-profile-detail-item">
            <div className="owner-profile-detail-icon">
              <Briefcase size={19} />
            </div>

            <div>
              <span>Business Name</span>
              <p>{profile.businessName}</p>
            </div>
          </div>

          <div className="owner-profile-detail-item">
            <div className="owner-profile-detail-icon">
              <CalendarDays size={19} />
            </div>

            <div>
              <span>Member Since</span>
              <p>{profile.joined}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="owner-profile-account-card">
        <div>
          <h3>Account Settings</h3>
          <p>Keep your personal information up to date.</p>
        </div>

        <button onClick={handleEdit}>
          Manage Account
        </button>
      </section>
    </div>
  );
}

export default OwnerProfile;
