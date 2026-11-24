
import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { logoutUser } from "../services/auth";
import "../styles/admin-layout.css";

function AdminLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigation = [
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "User Management", path: "/admin/users" },
    { label: "Listing Management", path: "/admin/listings" },
    { label: "Report Management", path: "/admin/reports" },
    { label: "Admin Profile", path: "/admin/profile" }
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="admin-layout">
      <header className="admin-navbar">
        <Link to="/admin/dashboard" className="admin-brand" onClick={closeMenu}>
          Roomie<span>.</span>
          <small>Admin</small>
        </Link>

        <nav className="admin-nav-links">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin/dashboard"}
              className={({ isActive }) =>
                isActive ? "admin-nav-link active" : "admin-nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-nav-actions">
          <button
  type="button"
  className="admin-logout-link"
  onClick={logoutUser}
>
  Logout
</button>
        </div>

        <button
          type="button"
          className={`admin-menu-toggle ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="admin-mobile-menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </header>

      <div
        className={`admin-mobile-overlay ${menuOpen ? "show" : ""}`}
        onClick={closeMenu}
      ></div>

      <aside
        id="admin-mobile-menu"
        className={`admin-mobile-menu ${menuOpen ? "show" : ""}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="admin-mobile-menu-header">
          <span>Admin Menu</span>
          <button type="button" onClick={closeMenu} aria-label="Close menu">
            &times;
          </button>
        </div>

        <nav className="admin-mobile-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin/dashboard"}
              className={({ isActive }) =>
                isActive ? "admin-mobile-link active" : "admin-mobile-link"
              }
              onClick={closeMenu}
            >
              {item.label}
            </NavLink>
          ))}

          <button
  type="button"
  className="admin-mobile-logout"
  onClick={() => {
    closeMenu();
    logoutUser();
  }}
>
  Logout
</button>
        </nav>
      </aside>

      <main className="admin-page-content">
        {children}
      </main>

      <footer className="admin-footer">
        <div className="admin-footer-container">
          <div className="admin-footer-top">
            <div className="admin-footer-brand-section">
              <Link
                to="/admin/dashboard"
                className="admin-footer-brand"
                onClick={closeMenu}
              >
                Roomie<span>.</span>
              </Link>

              <span className="admin-footer-badge">ADMIN PORTAL</span>

              <p className="admin-footer-description">
                Your central workspace for managing users, property listings
                and building a trusted Roomie community.
              </p>
            </div>

            <div className="admin-footer-column">
              <h4>Administration</h4>
              <Link to="/admin/dashboard">Dashboard</Link>
              <Link to="/admin/users">User Management</Link>
              <Link to="/admin/listings">Listing Management</Link>
              <Link to="/admin/reports">Report Management</Link>
            </div>

            <div className="admin-footer-column">
              <h4>Account</h4>
              <Link to="/admin/profile">Admin Profile</Link>
              <button
  type="button"
  className="admin-logout-button"
  onClick={logoutUser}
>
  Sign Out
</button>
              <span>Roomie Administration Portal</span>
            </div>
          </div>

          <div className="admin-footer-bottom">
            <p>
              © {new Date().getFullYear()} Roomie. All rights reserved.
            </p>

            <p className="admin-footer-bottom-note">
              Built for better spaces and stronger communities.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default AdminLayout;
