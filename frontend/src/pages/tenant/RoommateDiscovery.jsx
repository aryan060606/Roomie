
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Users,
  Heart,
  SlidersHorizontal,
  GraduationCap,
  BriefcaseBusiness,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/roommate-discovery.css";

function RoommateDiscovery() {
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("All Locations");
  const [occupationFilter, setOccupationFilter] = useState("All");
  const [maxBudget, setMaxBudget] = useState("15000");
  const [minBudget, setMinBudget] = useState("");
  const [lifestyleFilter, setLifestyleFilter] = useState("");
  const [foodFilter, setFoodFilter] = useState("");
  const [smokingFilter, setSmokingFilter] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [roommates, setRoommates] = useState([]);
  const [shortlisted, setShortlisted] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shortlistError, setShortlistError] = useState("");
  const [shortlistLoading, setShortlistLoading] = useState([]);

  const loadShortlist = useCallback(async () => {
    try {
      const response = await api.get("/api/roommates/shortlist");
      const profiles = response.data.roommates || [];
      setShortlisted(profiles.map((person) => person.user_id));
    } catch {
      setShortlistError("Unable to load your shortlist.");
    }
  }, []);

  const loadRoommates = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = {
      page,
      per_page: 12
    };

    if (searchTerm.trim()) params.search = searchTerm.trim();
    if (locationFilter !== "All Locations") {
      params.location = locationFilter;
    }
    if (occupationFilter !== "All") {
      params.occupation = occupationFilter;
    }
    if (maxBudget) params.max_budget = Number(maxBudget);
    if (minBudget) params.min_budget = Number(minBudget);
    if (lifestyleFilter.trim()) {
      params.lifestyle = lifestyleFilter.trim();
    }
    if (foodFilter) params.food_preference = foodFilter;
    if (smokingFilter) params.smoking_preference = smokingFilter;
    if (minAge) params.min_age = Number(minAge);
    if (maxAge) params.max_age = Number(maxAge);

    try {
      const response = await api.get("/api/roommates/", { params });
      const data = response.data;

      setRoommates(data.roommates || []);
      setTotal(data.total || 0);
      setTotalPages(data.total_pages || 1);
    } catch (requestError) {
      setRoommates([]);
      setTotal(0);
      setTotalPages(1);
      setError(
        requestError.response?.data?.message ||
          "Unable to load roommate profiles. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [
    page,
    searchTerm,
    locationFilter,
    occupationFilter,
    maxBudget,
    minBudget,
    lifestyleFilter,
    foodFilter,
    smokingFilter,
    minAge,
    maxAge
  ]);

  useEffect(() => {
    loadShortlist();
  }, [loadShortlist]);

  useEffect(() => {
    loadRoommates();
  }, [loadRoommates]);

  const updateFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setLocationFilter("All Locations");
    setOccupationFilter("All");
    setMaxBudget("15000");
    setMinBudget("");
    setLifestyleFilter("");
    setFoodFilter("");
    setSmokingFilter("");
    setMinAge("");
    setMaxAge("");
    setPage(1);
  };

  const toggleShortlist = async (userId) => {
    if (shortlistLoading.includes(userId)) return;

    setShortlistError("");
    setShortlistLoading((current) => [...current, userId]);

    const isShortlisted = shortlisted.includes(userId);

    try {
      if (isShortlisted) {
        await api.delete(`/api/roommates/shortlist/${userId}`);
        setShortlisted((current) =>
          current.filter((id) => id !== userId)
        );
      } else {
        await api.post(`/api/roommates/shortlist/${userId}`);
        setShortlisted((current) => [...current, userId]);
      }
    } catch (requestError) {
      setShortlistError(
        requestError.response?.data?.message ||
          "Unable to update your shortlist. Please try again."
      );
    } finally {
      setShortlistLoading((current) =>
        current.filter((id) => id !== userId)
      );
    }
  };

  const formatBudget = (budget) => {
    if (budget === null || budget === undefined) return "Not specified";
    return `₹${Number(budget).toLocaleString("en-IN")}`;
  };

  return (
    <main className="roommate-discovery-page">
      <div className="roommate-discovery-container">
        <header className="roommate-discovery-header">
          <div>
            <span className="roommate-eyebrow">FIND YOUR PEOPLE</span>
            <h1>Discover Roommates</h1>
            <p>
              Find people with similar lifestyles, interests, and budgets to
              make sharing a home easier.
            </p>
          </div>

          <div className="roommate-header-count">
            <Users size={21} />
            <span>{total} Profiles</span>
          </div>
        </header>

        <section className="roommate-search-panel">
          <div className="roommate-search-input">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by name, location, occupation, or course..."
              value={searchTerm}
              onChange={(event) =>
                updateFilter(setSearchTerm, event.target.value)
              }
            />
          </div>

          <div className="roommate-filters-heading">
            <div>
              <SlidersHorizontal size={17} />
              <strong>Refine Your Search</strong>
            </div>
            <button type="button" onClick={resetFilters}>
              <X size={15} />
              Reset
            </button>
          </div>

          <div className="roommate-filters">
            <label>
              Location
              <select
                value={locationFilter}
                onChange={(event) =>
                  updateFilter(setLocationFilter, event.target.value)
                }
              >
                <option value="All Locations">All Locations</option>
                <option value="Shimla">Shimla</option>
                <option value="Solan">Solan</option>
                <option value="Chandigarh">Chandigarh</option>
              </select>
            </label>

            <label>
              Occupation
              <select
                value={occupationFilter}
                onChange={(event) =>
                  updateFilter(setOccupationFilter, event.target.value)
                }
              >
                <option value="All">All Occupations</option>
                <option value="University Student">Student</option>
                <option value="Working Professional">
                  Working Professional
                </option>
              </select>
            </label>

            <label>
              Maximum Monthly Budget
              <select
                value={maxBudget}
                onChange={(event) =>
                  updateFilter(setMaxBudget, event.target.value)
                }
              >
                <option value="">Any Budget</option>
                <option value="5000">Up to ₹5,000</option>
                <option value="7000">Up to ₹7,000</option>
                <option value="10000">Up to ₹10,000</option>
                <option value="15000">Up to ₹15,000</option>
              </select>
            </label>

            <label>
              Minimum Monthly Budget
              <input
                type="number"
                min="0"
                placeholder="Minimum budget"
                value={minBudget}
                onChange={(event) =>
                  updateFilter(setMinBudget, event.target.value)
                }
              />
            </label>

            <label>
              Lifestyle
              <input
                type="text"
                placeholder="Enter lifestyle"
                value={lifestyleFilter}
                onChange={(event) =>
                  updateFilter(setLifestyleFilter, event.target.value)
                }
              />
            </label>

            <label>
              Food Preference
              <select
                value={foodFilter}
                onChange={(event) =>
                  updateFilter(setFoodFilter, event.target.value)
                }
              >
                <option value="">Any Preference</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Vegan">Vegan</option>
              </select>
            </label>

            <label>
              Smoking Preference
              <select
                value={smokingFilter}
                onChange={(event) =>
                  updateFilter(setSmokingFilter, event.target.value)
                }
              >
                <option value="">Any Preference</option>
                <option value="Non-Smoker">Non-Smoker</option>
                <option value="Smoker">Smoker</option>
                <option value="Doesn't Matter">Doesn't Matter</option>
              </select>
            </label>

            <label>
              Minimum Age
              <input
                type="number"
                min="18"
                max="100"
                placeholder="Min age"
                value={minAge}
                onChange={(event) =>
                  updateFilter(setMinAge, event.target.value)
                }
              />
            </label>

            <label>
              Maximum Age
              <input
                type="number"
                min="18"
                max="100"
                placeholder="Max age"
                value={maxAge}
                onChange={(event) =>
                  updateFilter(setMaxAge, event.target.value)
                }
              />
            </label>
          </div>
        </section>

        <div className="roommate-results-heading">
          <div>
            <h2>Potential Roommates</h2>
            <p>Browse profiles and shortlist people you like.</p>
          </div>
          <span>{total} results</span>
        </div>

        {shortlistError && (
          <p className="roommate-shortlist-error" role="alert">
            {shortlistError}
          </p>
        )}

        {loading ? (
          <section className="roommate-loading-state">
            <div className="roommate-loader" />
            <p>Loading roommate profiles...</p>
          </section>
        ) : error ? (
          <section className="roommate-empty-state">
            <div className="roommate-empty-icon">
              <Users size={34} />
            </div>
            <h2>Unable to load profiles</h2>
            <p>{error}</p>
            <button type="button" onClick={loadRoommates}>
              Try Again
            </button>
          </section>
        ) : roommates.length > 0 ? (
          <>
            <section className="roommate-profiles-grid">
              {roommates.map((person) => {
                const profile = person.profile || {};
                const isShortlisted = shortlisted.includes(person.user_id);
                const interests = Array.isArray(profile.interests)
                  ? profile.interests
                  : [];

                return (
                  <article
                    className="roommate-profile-card"
                    key={person.user_id}
                  >
                    <div className="roommate-card-top">
                      <div className="roommate-avatar">
                        {(person.full_name || "U").charAt(0).toUpperCase()}
                      </div>

                      <button
                        type="button"
                        className={`roommate-shortlist-button ${
                          isShortlisted ? "active" : ""
                        }`}
                        onClick={() => toggleShortlist(person.user_id)}
                        disabled={shortlistLoading.includes(person.user_id)}
                        aria-label={
                          isShortlisted
                            ? "Remove from shortlist"
                            : "Add to shortlist"
                        }
                        title={
                          isShortlisted
                            ? "Remove from shortlist"
                            : "Add to shortlist"
                        }
                      >
                        <Heart
                          size={19}
                          fill={isShortlisted ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <div className="roommate-person-info">
                      <h3>
                        {person.full_name || "Roommate"}
                        {profile.age ? `, ${profile.age}` : ""}
                      </h3>

                      {profile.location && (
                        <p className="roommate-location">
                          <MapPin size={15} />
                          {profile.location}
                        </p>
                      )}

                      {profile.occupation && (
                        <div className="roommate-occupation">
                          {profile.occupation === "University Student" ? (
                            <GraduationCap size={16} />
                          ) : (
                            <BriefcaseBusiness size={16} />
                          )}
                          {profile.occupation}
                        </div>
                      )}

                      {profile.course && (
                        <p className="roommate-course">{profile.course}</p>
                      )}

                      {profile.bio && (
                        <p className="roommate-bio">{profile.bio}</p>
                      )}

                      {interests.length > 0 && (
                        <div className="roommate-interests">
                          {interests.map((interest, index) => (
                            <span key={`${interest}-${index}`}>
                              {interest}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="roommate-budget">
                        <span>Monthly Budget</span>
                        <strong>
                          {formatBudget(profile.monthly_budget)}
                        </strong>
                      </div>

                      {profile.preferred_environment && (
                        <div className="roommate-preference">
                          <span>Looking for</span>
                          <p>{profile.preferred_environment}</p>
                        </div>
                      )}

                      <Link
                        to={`/tenant/roommates/${person.user_id}`}
                        className="view-roommate-profile"
                      >
                        View Profile
                        <ArrowRight size={17} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </section>

            {totalPages > 1 && (
              <div className="roommate-pagination">
                <button
                  type="button"
                  onClick={() => setPage((current) => current - 1)}
                  disabled={page <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                <span>
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= totalPages}
                  aria-label="Next page"
                >
                  Next
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        ) : (
          <section className="roommate-empty-state">
            <div className="roommate-empty-icon">
              <Users size={34} />
            </div>
            <h2>No roommates found</h2>
            <p>
              Try changing your search or filters to discover more profiles.
            </p>
            <button type="button" onClick={resetFilters}>
              Reset Filters
            </button>
          </section>
        )}
      </div>
    </main>
  );
}

export default RoommateDiscovery;
