
import React, { useEffect, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Eye,
  Ban,
  CheckCircle,
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/UserManagement.css";

function formatDate(dateValue) {
  if (!dateValue) return "Not available";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function capitalize(value) {
  if (!value) return "Unknown";

  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total_users: 0,
    active_users: 0,
    suspended_users: 0,
    new_users: 0
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    has_next: false,
    has_prev: false
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/admin/users", {
        params: {
          page,
          per_page: 10,
          search: search.trim(),
          role: roleFilter === "All"
            ? "all"
            : roleFilter === "Property Owner"
              ? "owner"
              : roleFilter.toLowerCase(),
          status: statusFilter === "All"
            ? "all"
            : statusFilter === "Suspended"
              ? "suspended"
              : statusFilter.toLowerCase()
        }
      });

      const result = response.data?.data;

      if (!response.data?.success || !result?.success) {
        throw new Error(
          response.data?.message || "Failed to fetch users."
        );
      }

      setUsers(Array.isArray(result.users) ? result.users : []);
      setStats(result.stats || {
        total_users: 0,
        active_users: 0,
        suspended_users: 0,
        new_users: 0
      });
      setPagination(result.pagination || {
        page: 1,
        pages: 1,
        total: 0,
        has_next: false,
        has_prev: false
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, search, statusFilter, roleFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, roleFilter]);

  const fetchUserDetails = async (userId) => {
    try {
      setError("");

      const response = await api.get(`/api/admin/users/${userId}`);
      const result = response.data?.data;

      if (!response.data?.success || !result?.success || !result.user) {
        throw new Error(
          response.data?.message || "Failed to fetch user details."
        );
      }

      setSelectedUser(result.user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load user details."
      );
    }
  };

  const toggleUserStatus = async (user) => {
    try {
      setActionLoading(true);
      setError("");

      const isActive = !user.is_active;

      const response = await api.put(
        `/api/admin/users/${user.id}/status`,
        {
          is_active: isActive
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to update user status."
        );
      }

      if (selectedUser?.id === user.id) {
        setSelectedUser(response.data.user || {
          ...selectedUser,
          is_active: isActive
        });
      }

      await fetchUsers();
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

  const getUserRole = (role) => {
    if (role?.toLowerCase() === "owner") return "Property Owner";
    return capitalize(role);
  };

  const getUserStatus = (user) => {
    return user.is_active ? "Active" : "Suspended";
  };

  const activeUser = selectedUser?.is_active;

  return (
    <div className="user-management-page">
      <header className="user-management-header">
        <div>
          <p className="admin-dashboard-eyebrow">ADMIN WORKSPACE</p>
          <h1>User Management</h1>
          <p className="admin-dashboard-subtitle">
            View, manage and monitor registered Roomie users.
          </p>
        </div>

        <div className="user-management-header-icon">
          <Users size={25} />
        </div>
      </header>

      {error && (
        <div role="alert">
          {error}
        </div>
      )}

      <section className="user-stats-grid">
        <div className="user-stat-card">
          <div className="user-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <p>Total Users</p>
            <h2>{loading ? "..." : stats.total_users}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon green">
            <UserCheck size={22} />
          </div>
          <div>
            <p>Active Users</p>
            <h2>{loading ? "..." : stats.active_users}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon red">
            <UserX size={22} />
          </div>
          <div>
            <p>Suspended Users</p>
            <h2>{loading ? "..." : stats.suspended_users}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon purple">
            <UserPlus size={22} />
          </div>
          <div>
            <p>New Users</p>
            <h2>{loading ? "..." : stats.new_users}</h2>
          </div>
        </div>
      </section>

      <section className="user-filter-section">
        <div className="user-search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search users by name or email"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter users by status"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>

        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          aria-label="Filter users by role"
        >
          <option value="All">All Roles</option>
          <option value="Tenant">Tenant</option>
          <option value="Property Owner">Property Owner</option>
          <option value="Admin">Admin</option>
        </select>
      </section>

      <section className="user-table-section">
        <div className="user-table-heading">
          <div>
            <h2>Registered Users</h2>
            <p>Manage all accounts on the Roomie platform.</p>
          </div>

          <span>{pagination.total} Results</span>
        </div>

        <div className="user-table-wrapper">
          <table className="user-management-table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Role</th>
                <th scope="col">Location</th>
                <th scope="col">Joined</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">Loading users...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6">No users found.</td>
                </tr>
              ) : (
                users.map((user) => {
                  const name = user.full_name || "Unknown User";
                  const status = getUserStatus(user);

                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="user-table-profile">
                          <div className="admin-user-avatar">
                            {name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{name}</strong>
                            <span>{user.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>{getUserRole(user.role)}</td>
                      <td>Not available</td>
                      <td>{formatDate(user.created_at)}</td>

                      <td>
                        <span
                          className={`user-status-badge ${
                            user.is_active ? "active" : "suspended"
                          }`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="user-table-actions">
                          <button
                            type="button"
                            className="user-view-button"
                            title="View Details"
                            aria-label={`View ${name} details`}
                            onClick={() => fetchUserDetails(user.id)}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            className={
                              user.is_active
                                ? "user-suspend-button"
                                : "user-activate-button"
                            }
                            title={
                              user.is_active
                                ? "Suspend User"
                                : "Reactivate User"
                            }
                            aria-label={
                              user.is_active
                                ? `Suspend ${name}`
                                : `Reactivate ${name}`
                            }
                            disabled={actionLoading}
                            onClick={() => toggleUserStatus(user)}
                          >
                            {user.is_active ? (
                              <Ban size={17} />
                            ) : (
                              <CheckCircle size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {!loading && users.length === 0 && (
            <div className="user-empty-state">
              <Users size={35} />
              <h3>No users found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>

        <div className="user-pagination">
          <button
            type="button"
            disabled={!pagination.has_prev || loading}
            onClick={() => setPage((previous) => previous - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page || 1} of {pagination.pages || 1}
          </span>

          <button
            type="button"
            disabled={!pagination.has_next || loading}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
          </button>
        </div>
      </section>

      {selectedUser && (
        <div
          className="user-modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="user-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="user-modal-close"
              aria-label="Close user details"
              onClick={() => setSelectedUser(null)}
            >
              <X size={21} />
            </button>

            <div className="user-modal-profile">
              <div className="admin-user-avatar">
                {(selectedUser.full_name || "U").charAt(0).toUpperCase()}
              </div>

              <h2 id="user-modal-title">
                {selectedUser.full_name || "Unknown User"}
              </h2>
              <p>{getUserRole(selectedUser.role)}</p>

              <span
                className={`user-status-badge ${
                  activeUser ? "active" : "suspended"
                }`}
              >
                {getUserStatus(selectedUser)}
              </span>
            </div>

            <div className="user-modal-information">
              <div>
                <Mail size={19} />
                <span>{selectedUser.email || "Not available"}</span>
              </div>

              <div>
                <Phone size={19} />
                <span>Not available</span>
              </div>

              <div>
                <MapPin size={19} />
                <span>Not available</span>
              </div>

              <div>
                <Calendar size={19} />
                <span>Joined {formatDate(selectedUser.created_at)}</span>
              </div>

              <div>
                <ShieldCheck size={19} />
                <span>
                  Email verification:{" "}
                  {selectedUser.email_verified ? "Verified" : "Not verified"}
                </span>
              </div>
            </div>

            <button
              type="button"
              className={
                activeUser
                  ? "user-modal-suspend"
                  : "user-modal-activate"
              }
              disabled={actionLoading}
              onClick={() => toggleUserStatus(selectedUser)}
            >
              {actionLoading
                ? "Please wait..."
                : activeUser
                  ? "Suspend Account"
                  : "Reactivate Account"}
            </button>
          </div>
        </div>
      )}

      <footer className="admin-dashboard-footer">
        Roomie Admin Panel · User Management
      </footer>
    </div>
  );
}

export default UserManagement;
