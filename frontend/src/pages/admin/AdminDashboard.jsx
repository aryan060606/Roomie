
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Building2,
  ClipboardList,
  Flag,
  TrendingUp,
  ArrowUpRight,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/AdminDashboard.css";

function formatTimeAgo(dateValue) {
  if (!dateValue) return "Recently";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Recently";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

  return date.toLocaleDateString();
}

function capitalize(value) {
  if (!value) return "Unknown";

  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function AdminDashboard() {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [pendingListings, setPendingListings] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          dashboardResponse,
          usersResponse,
          activitiesResponse,
          propertiesResponse
        ] = await Promise.all([
          api.get("/api/admin/dashboard"),
          api.get("/api/admin/users/recent?limit=5"),
          api.get("/api/admin/activities/recent?limit=5"),
          api.get("/api/admin/properties/pending")
        ]);

        const stats = dashboardResponse.data?.data;
        const users = usersResponse.data?.data?.users;
        const recentActivities = activitiesResponse.data?.data?.activities;
        const properties = propertiesResponse.data?.data?.properties;

        if (
          !dashboardResponse.data?.success ||
          !usersResponse.data?.success ||
          !activitiesResponse.data?.success ||
          !propertiesResponse.data?.success
        ) {
          throw new Error("Failed to load admin dashboard data.");
        }

        setDashboardStats(stats || {});
        setRecentUsers(Array.isArray(users) ? users : []);
        setActivities(Array.isArray(recentActivities) ? recentActivities : []);
        setPendingListings(Array.isArray(properties) ? properties : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      title: "Total Users",
      value: dashboardStats?.total_users ?? 0,
      change: `${dashboardStats?.total_tenants ?? 0} Tenants · ${dashboardStats?.total_owners ?? 0} Owners`,
      icon: Users,
      color: "blue"
    },
    {
      title: "Total Properties",
      value: dashboardStats?.total_properties ?? 0,
      change: `${dashboardStats?.approved_properties ?? 0} Approved`,
      icon: Building2,
      color: "green"
    },
    {
      title: "Pending Listings",
      value: dashboardStats?.pending_properties ?? 0,
      change: "Needs review",
      icon: ClipboardList,
      color: "orange"
    },
    {
      title: "Open Reports",
      value: dashboardStats?.open_reports ?? 0,
      change: "Needs attention",
      icon: Flag,
      color: "red"
    }
  ];

  const getActivityIcon = (activityType) => {
    const type = (activityType || "").toLowerCase();

    if (type.includes("user") || type.includes("register")) return Users;
    if (type.includes("property") || type.includes("listing")) return Building2;
    if (type.includes("report")) return Flag;

    return Clock;
  };

  const getActivityColor = (activityType) => {
    const type = (activityType || "").toLowerCase();

    if (type.includes("user") || type.includes("register")) return "blue";
    if (type.includes("property") || type.includes("listing")) return "green";
    if (type.includes("report")) return "red";

    return "orange";
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-header">
        <div>
          <p className="admin-dashboard-eyebrow">OVERVIEW</p>
          <h1>Admin Dashboard</h1>
          <p className="admin-dashboard-subtitle">
            Welcome back! Here's what's happening on Roomie today.
          </p>
        </div>

        <div className="admin-dashboard-date">
          <Clock size={16} />
          <span>Admin Overview</span>
        </div>
      </div>

      {error && (
        <div className="admin-dashboard-error" role="alert">
          {error}
        </div>
      )}

      <section className="admin-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="admin-stat-card" key={stat.title}>
              <div className={`admin-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div className="admin-stat-info">
                <p>{stat.title}</p>
                <h2>{loading ? "..." : stat.value}</h2>
                <span className={`admin-stat-change ${stat.color}`}>
                  {stat.change}
                </span>
              </div>

              <TrendingUp className="admin-stat-trend" size={18} />
            </div>
          );
        })}
      </section>

      <section className="admin-dashboard-main-grid">
        <div className="admin-dashboard-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Recent Users</h2>
              <p>Latest users registered on Roomie</p>
            </div>

            <Link to="/admin/users" className="admin-view-all">
              View All <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-dashboard-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4">Loading users...</td>
                  </tr>
                ) : recentUsers.length === 0 ? (
                  <tr>
                    <td colSpan="4">No users found.</td>
                  </tr>
                ) : (
                  recentUsers.map((user) => {
                    const name = user.full_name || "Unknown User";
                    const status = user.is_active ? "Active" : "Inactive";

                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="admin-user-cell">
                            <div className="admin-user-avatar">
                              {name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <strong>{name}</strong>
                              <span>{user.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>{capitalize(user.role)}</td>

                        <td>
                          <span
                            className={`admin-status-badge ${status.toLowerCase()}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          <Link
                            to={`/admin/users/${user.id}`}
                            className="admin-table-action"
                            aria-label={`View ${name}`}
                          >
                            <Eye size={17} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-dashboard-panel admin-activity-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest platform updates</p>
            </div>
          </div>

          <div className="admin-activity-list">
            {loading ? (
              <p>Loading activities...</p>
            ) : activities.length === 0 ? (
              <p>No recent activities found.</p>
            ) : (
              activities.map((activity) => {
                const Icon = getActivityIcon(activity.activity_type);
                const color = getActivityColor(activity.activity_type);

                return (
                  <div className="admin-activity-item" key={activity.id}>
                    <div className={`admin-activity-icon ${color}`}>
                      <Icon size={18} />
                    </div>

                    <div className="admin-activity-content">
                      <strong>{activity.title || "Platform activity"}</strong>
                      <p>
                        {activity.description ||
                          activity.user_name ||
                          "A platform update occurred."}
                      </p>
                      <span>{formatTimeAgo(activity.created_at)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <section className="admin-dashboard-panel admin-pending-panel">
        <div className="admin-panel-header">
          <div>
            <h2>Pending Property Approvals</h2>
            <p>Properties waiting for administrator review</p>
          </div>

          <Link to="/admin/listings" className="admin-view-all">
            Manage Listings <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="admin-pending-list">
          {loading ? (
            <p>Loading pending properties...</p>
          ) : pendingListings.length === 0 ? (
            <p>No pending properties found.</p>
          ) : (
            pendingListings.map((listing) => (
              <div className="admin-pending-item" key={listing.id}>
                <div className="admin-pending-property-icon">
                  <Building2 size={22} />
                </div>

                <div className="admin-pending-property-info">
                  <strong>{listing.title}</strong>
                  <span>
                    {[listing.city, listing.state].filter(Boolean).join(", ") ||
                      listing.address ||
                      "Location unavailable"}
                  </span>
                  <small>Owner: {listing.owner_name || "Unknown"}</small>
                </div>

                <div className="admin-pending-date">
                  <Clock size={14} />
                  <span>{formatTimeAgo(listing.created_at)}</span>
                </div>

                <Link
                  to={`/admin/listings/${listing.id}`}
                  className="admin-review-button"
                >
                  Review
                </Link>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="admin-quick-actions">
        <div>
          <h2>Quick Actions</h2>
          <p>Manage important areas of your platform</p>
        </div>

        <div className="admin-quick-action-links">
          <Link to="/admin/users">
            <Users size={19} />
            Manage Users
          </Link>

          <Link to="/admin/listings">
            <CheckCircle size={19} />
            Review Listings
          </Link>

          <Link to="/admin/reports">
            <AlertCircle size={19} />
            Review Reports
          </Link>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
