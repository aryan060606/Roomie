
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  GraduationCap,
  BriefcaseBusiness,
  Heart,
  MessageCircle,
  Wallet,
  Home,
  CalendarDays,
  CheckCircle,
  User,
  Flag
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/roommate-profile.css";

function RoommateProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [roommate, setRoommate] = useState(null);
  const [shortlisted, setShortlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingShortlist, setSavingShortlist] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const [profileResponse, shortlistResponse] = await Promise.all([
        api.get(`/api/roommates/${id}`),
        api.get("/api/roommates/shortlist")
      ]);

      const profileData = profileResponse.data.roommate;
      const shortlistProfiles = shortlistResponse.data.roommates || [];

      if (!profileData) {
        setRoommate(null);
        return;
      }

      setRoommate(profileData);
      setShortlisted(
        shortlistProfiles.some(
          (person) => Number(person.user_id) === Number(id)
        )
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load this roommate profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const toggleShortlist = async () => {
    if (!roommate || savingShortlist) return;

    setSavingShortlist(true);
    setMessage("");

    try {
      if (shortlisted) {
        await api.delete(`/api/roommates/shortlist/${roommate.user_id}`);
        setShortlisted(false);
        setMessage("Roommate removed from your shortlist.");
      } else {
        await api.post(`/api/roommates/shortlist/${roommate.user_id}`);
        setShortlisted(true);
        setMessage("Roommate added to your shortlist.");
      }
    } catch (requestError) {
      setMessage(
        requestError.response?.data?.message ||
          "Unable to update your shortlist. Please try again."
      );
    } finally {
      setSavingShortlist(false);
    }
  };

  const handleContact = () => {
    setMessage(
      "Direct roommate messaging is not supported by the current backend yet."
    );
  };
  const handleReportUser = () => {
  navigate("/tenant/create-report", {
    state: {
      reportedUserId: Number(roommate.user_id),
      reportedUserName: roommate.full_name
    }
  });
};

  const formatBudget = (budget) => {
    if (budget === null || budget === undefined) {
      return "Not specified";
    }

    return `₹${Number(budget).toLocaleString("en-IN")}`;
  };

  const displayValue = (value) => {
    return value || "Not specified";
  };

  if (loading) {
    return (
      <main className="roommate-profile-page">
        <div className="roommate-profile-container">
          <section className="roommate-profile-loading">
            <div className="roommate-profile-loader" />
            <p>Loading roommate profile...</p>
          </section>
        </div>
      </main>
    );
  }

  if (error || !roommate) {
    return (
      <main className="roommate-profile-page">
        <div className="roommate-profile-container">
          <section className="roommate-profile-not-found">
            <User size={42} />
            <h1>{error ? "Unable to Load Profile" : "Profile Not Found"}</h1>
            <p>
              {error || "This roommate profile is unavailable."}
            </p>

            {error && (
              <button
                type="button"
                className="roommate-profile-retry"
                onClick={loadProfile}
              >
                Try Again
              </button>
            )}

            <Link to="/tenant/roommates">
              <ArrowLeft size={17} />
              Back to Roommate Discovery
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const profile = roommate.profile || {};
  const interests = Array.isArray(profile.interests)
    ? profile.interests
    : [];

  return (
    <main className="roommate-profile-page">
      <div className="roommate-profile-container">
        <Link to="/tenant/roommates" className="roommate-profile-back">
          <ArrowLeft size={18} />
          Back to Roommate Discovery
        </Link>

        <section className="roommate-profile-hero">
          <div className="roommate-profile-avatar">
            {(roommate.full_name || "U").charAt(0).toUpperCase()}
          </div>

          <div className="roommate-profile-hero-info">
            <span className="roommate-profile-label">
              ROOMMATE PROFILE
            </span>

            <h1>
              {roommate.full_name || "Roommate"}
              {profile.age ? `, ${profile.age}` : ""}
            </h1>

            <p className="roommate-profile-location">
              <MapPin size={17} />
              {displayValue(profile.location)}
            </p>

            {profile.occupation && (
              <div className="roommate-profile-occupation">
                {profile.occupation === "University Student" ? (
                  <GraduationCap size={17} />
                ) : (
                  <BriefcaseBusiness size={17} />
                )}
                {profile.occupation}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`roommate-profile-save ${
              shortlisted ? "active" : ""
            }`}
            onClick={toggleShortlist}
            disabled={savingShortlist}
          >
            <Heart
              size={18}
              fill={shortlisted ? "currentColor" : "none"}
            />
            {savingShortlist
              ? "Updating..."
              : shortlisted
                ? "Shortlisted"
                : "Add to Shortlist"}
          </button>
        </section>

        {message && (
          <p
            className="roommate-contact-message"
            role="status"
          >
            {message}
          </p>
        )}

        <div className="roommate-profile-content">
          <div className="roommate-profile-main">
            <section className="roommate-profile-card">
              <h2>About Me</h2>
              <p className="roommate-profile-bio">
                {displayValue(profile.bio)}
              </p>
            </section>

            <section className="roommate-profile-card">
              <h2>Interests & Hobbies</h2>

              {interests.length > 0 ? (
                <div className="roommate-profile-interests">
                  {interests.map((interest, index) => (
                    <span key={`${interest}-${index}`}>
                      {interest}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="roommate-profile-bio">
                  No interests added yet.
                </p>
              )}
            </section>

            <section className="roommate-profile-card">
              <h2>Lifestyle & Preferences</h2>

              <div className="roommate-lifestyle-list">
                <div>
                  <Home size={19} />
                  <span>Preferred Environment</span>
                  <strong>
                    {displayValue(profile.preferred_environment)}
                  </strong>
                </div>

                <div>
                  <CalendarDays size={19} />
                  <span>Move-in Preference</span>
                  <strong>
                    {displayValue(profile.move_in_preference)}
                  </strong>
                </div>

                <div>
                  <User size={19} />
                  <span>Lifestyle</span>
                  <strong>
                    {displayValue(profile.lifestyle)}
                  </strong>
                </div>

                <div>
                  <CheckCircle size={19} />
                  <span>Smoking Preference</span>
                  <strong>
                    {displayValue(profile.smoking_preference)}
                  </strong>
                </div>

                <div>
                  <Home size={19} />
                  <span>Food Preference</span>
                  <strong>
                    {displayValue(profile.food_preference)}
                  </strong>
                </div>
              </div>
            </section>
          </div>

          <aside className="roommate-profile-sidebar">
            <section className="roommate-profile-card roommate-budget-card">
              <div className="roommate-budget-icon">
                <Wallet size={23} />
              </div>

              <span>Monthly Accommodation Budget</span>

              <h2>{formatBudget(profile.monthly_budget)}</h2>

              <p>Preferred monthly rent contribution</p>

              <div className="roommate-budget-divider" />

              <div className="roommate-course-info">
                <span>Education / Profession</span>
                <strong>{displayValue(profile.course)}</strong>
              </div>

              <button
                type="button"
                className="roommate-contact-button"
                onClick={handleContact}
              >
                <MessageCircle size={18} />
                Contact Roommate
              </button>
              <button
  type="button"
  className="roommate-report-button"
  onClick={handleReportUser}
>
  <Flag size={17} />
  Report User
</button>
            </section>

            <section className="roommate-profile-card roommate-safety-card">
              <CheckCircle size={22} />
              <h3>Connect Safely</h3>
              <p>
                Get to know a potential roommate, discuss expectations, and
                meet in a safe public place before making arrangements.
              </p>
            </section>
          </aside>
        </div>

        <div className="roommate-profile-footer">
          <Link to="/tenant/roommates">
            <ArrowLeft size={17} />
            Explore More Roommates
          </Link>
        </div>
      </div>
    </main>
  );
}

export default RoommateProfile;
