
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Home,
  Search,
  Heart,
  Users,
  FileText,
  MessageCircle,
  User,
  ArrowRight,
  RefreshCw
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/tenant-dashboard.css";

function TenantDashboard() {
  const [dashboard, setDashboard] = useState({
    name: "",
    savedProperties: null,
    applications: null,
    shortlistedRoommates: null,
    unreadMessages: null,
    activities: []
  });

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  const loadDashboard = async () => {
    setLoading(true);

    const requests = [
      { key: "profile", request: () => api.get("/api/profile/") },
      { key: "savedProperties", request: () => api.get("/api/properties/saved") },
      { key: "applications", request: () => api.get("/api/properties/applications/my") },
      { key: "shortlistedRoommates", request: () => api.get("/api/roommates/shortlist") },
      { key: "messages", request: () => api.get("/api/messages/conversations") },
      { key: "activities", request: () => api.get("/api/activities/my", { params: { page: 1, per_page: 5 } }) }
    ];

    const results = await Promise.allSettled(
      requests.map((item) => item.request())
    );

    const updatedDashboard = {
      name: "",
      savedProperties: null,
      applications: null,
      shortlistedRoommates: null,
      unreadMessages: null,
      activities: []
    };

    const updatedErrors = {};

    results.forEach((result, index) => {
      const key = requests[index].key;

      if (result.status === "rejected") {
        updatedErrors[key] = "Unable to load this information.";
        return;
      }

      const data = result.value.data;

      if (data?.success === false) {
        updatedErrors[key] = data.message || "Unable to load this information.";
        return;
      }

      if (key === "profile") {
        updatedDashboard.name = data?.user?.full_name || "";
      }

      if (key === "savedProperties") {
        updatedDashboard.savedProperties = Number(data?.total ?? data?.saved_properties?.length ?? 0);
      }

      if (key === "applications") {
        updatedDashboard.applications = Number(data?.total ?? data?.applications?.length ?? 0);
      }

      if (key === "shortlistedRoommates") {
        updatedDashboard.shortlistedRoommates = Number(data?.total ?? data?.roommates?.length ?? 0);
      }

      if (key === "messages") {
        updatedDashboard.unreadMessages = (data?.conversations || []).reduce(
          (total, conversation) => total + Number(conversation.unread_count || 0),
          0
        );
      }

      if (key === "activities") {
        updatedDashboard.activities = data?.activities || [];
      }
    });

    setDashboard(updatedDashboard);
    setErrors(updatedErrors);
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = [
    {
      label: "Saved Properties",
      value: dashboard.savedProperties,
      icon: Heart,
      path: "/tenant/saved-properties"
    },
    {
      label: "Applications",
      value: dashboard.applications,
      icon: FileText,
      path: "/tenant/applications"
    },
    {
      label: "Shortlisted Roommates",
      value: dashboard.shortlistedRoommates,
      icon: Users,
      path: "/tenant/roommates"
    },
    {
      label: "Unread Messages",
      value: dashboard.unreadMessages,
      icon: MessageCircle,
      path: "/tenant/chat"
    }
  ];

  const actions = [
    {
      title: "Find Properties",
      description: "Explore available rooms and properties.",
      label: "Explore",
      icon: Search,
      path: "/tenant/properties"
    },
    {
      title: "Find Roommates",
      description: "Connect with people looking for roommates.",
      label: "Discover",
      icon: Users,
      path: "/tenant/roommates"
    },
    {
      title: "Saved Properties",
      description: "View the properties you have saved.",
      label: "View Saved",
      icon: Heart,
      path: "/tenant/saved-properties"
    },
    {
      title: "My Applications",
      description: "Track your property applications.",
      label: "View Applications",
      icon: Home,
      path: "/tenant/applications"
    }
  ];

  const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="tenant-dashboard">
      <div className="tenant-dashboard-header">
        <div>
          <p className="tenant-dashboard-greeting">
            {dashboard.name ? `Welcome back, ${dashboard.name}!` : "Welcome back!"}
          </p>
          <h1>Your Dashboard</h1>
          <p className="tenant-dashboard-subtitle">
            Find your perfect space and connect with your future roommates.
          </p>
        </div>

        <Link
          to="/tenant/profile"
          className="tenant-dashboard-profile"
          aria-label="View profile"
        >
          <User size={22} />
        </Link>
      </div>

      <div className="tenant-dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              to={stat.path}
              className="tenant-stat-card"
              key={stat.label}
            >
              <div className="tenant-stat-icon">
                <Icon />
              </div>
              <h3>
                {loading ? "..." : errors[
                  stat.label === "Saved Properties"
                    ? "savedProperties"
                    : stat.label === "Applications"
                    ? "applications"
                    : stat.label === "Shortlisted Roommates"
                    ? "shortlistedRoommates"
                    : "messages"
                ] ? "—" : stat.value}
              </h3>
              <p>{stat.label}</p>
            </Link>
          );
        })}
      </div>

      <section className="tenant-dashboard-section">
        <div className="tenant-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>What would you like to do today?</p>
          </div>
        </div>

        <div className="tenant-quick-actions">
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                to={action.path}
                className="tenant-action-card"
                key={action.title}
              >
                <Icon />
                <h3>{action.title}</h3>
                <p>{action.description}</p>
                <span>
                  {action.label}
                  <ArrowRight size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="tenant-dashboard-section">
        <div className="tenant-section-heading tenant-activity-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Your latest updates will appear here.</p>
          </div>

          <button
            type="button"
            className="tenant-dashboard-refresh"
            onClick={loadDashboard}
            disabled={loading}
            aria-label="Refresh dashboard"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="tenant-empty-state">
            <div className="tenant-dashboard-spinner" />
            <p>Loading your dashboard...</p>
          </div>
        ) : errors.activities ? (
          <div className="tenant-empty-state">
            <FileText size={34} />
            <h3>Activity unavailable</h3>
            <p>{errors.activities}</p>
          </div>
        ) : dashboard.activities.length > 0 ? (
          <div className="tenant-activity-list">
            {dashboard.activities.map((activity) => (
              <div className="tenant-activity-item" key={activity.id}>
                <div className="tenant-activity-icon">
                  <FileText size={19} />
                </div>
                <div className="tenant-activity-content">
                  <h3>{activity.title}</h3>
                  {activity.description && <p>{activity.description}</p>}
                  <span>{formatDate(activity.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="tenant-empty-state">
            <FileText size={34} />
            <h3>No activity yet</h3>
            <p>
              Start exploring properties and connecting with roommates
              to see your activity here.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default TenantDashboard;
