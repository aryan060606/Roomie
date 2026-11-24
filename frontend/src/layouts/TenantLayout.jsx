
import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { logoutUser } from "../services/auth";
import "../styles/tenant-layout.css";

function TenantLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigation = [
    { label: "Dashboard", path: "/tenant/dashboard" },
    { label: "Find Properties", path: "/tenant/properties" },
    { label: "Saved Properties", path: "/tenant/saved-properties" },
    { label: "Roommates", path: "/tenant/roommates" },
    { label: "Applications", path: "/tenant/applications" },
    { label: "Messages", path: "/tenant/chat" },
    { label: "Report Issue", path: "/tenant/create-report" }
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="tenant-layout">
      <header className="tenant-navbar">
        <Link to="/tenant/dashboard" className="tenant-brand" onClick={closeMenu}>
          Roomie<span>.</span>
        </Link>

        <nav className="tenant-nav-links">
          {navigation.slice(0, 6).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/tenant/dashboard"}
              className={({ isActive }) =>
                isActive ? "tenant-nav-link active" : "tenant-nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="tenant-nav-actions">
          <NavLink to="/tenant/profile" className="tenant-profile-link">
            My Profile
          </NavLink>

          <button
            type="button"
            className="tenant-mobile-logout"
            onClick={() => {
              closeMenu();
              logoutUser();
            }}
          >
            Logout
          </button>
        </div>

        <button
          type="button"
          className={`tenant-menu-toggle ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="tenant-mobile-menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </header>

      <div
        className={`tenant-mobile-overlay ${menuOpen ? "show" : ""}`}
        onClick={closeMenu}
      ></div>

      <aside
        id="tenant-mobile-menu"
        className={`tenant-mobile-menu ${menuOpen ? "show" : ""}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="tenant-mobile-menu-header">
          <span>Tenant Menu</span>
          <button type="button" onClick={closeMenu} aria-label="Close menu">
            &times;
          </button>
        </div>

        <nav className="tenant-mobile-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/tenant/dashboard"}
              className={({ isActive }) =>
                isActive ? "tenant-mobile-link active" : "tenant-mobile-link"
              }
              onClick={closeMenu}
            >
              {item.label}
            </NavLink>
          ))}

          <NavLink
            to="/tenant/profile"
            className={({ isActive }) =>
              isActive ? "tenant-mobile-link active" : "tenant-mobile-link"
            }
            onClick={closeMenu}
          >
            My Profile
          </NavLink>

          <button
            type="button"
            className="tenant-logout-link"
            onClick={logoutUser}
          >
            Logout
          </button>
        </nav>
      </aside>

      <div className="tenant-page-content">
        {children}
      </div>

      <footer className="tenant-footer">
        <div className="tenant-footer-container">
          <div className="tenant-footer-top">
            <div className="tenant-footer-brand-section">
              <Link
                to="/tenant/dashboard"
                className="tenant-footer-brand"
                onClick={closeMenu}
              >
                Roomie<span>.</span>
              </Link>

              <p className="tenant-footer-description">
                Find a place that feels like home and connect with people
                who make every space better.
              </p>

              <p className="tenant-footer-motto">
                Find Your Space. Find Your People.
              </p>
            </div>

            <div className="tenant-footer-column">
              <h4>Explore</h4>
              <Link to="/tenant/properties">Find Properties</Link>
              <Link to="/tenant/saved-properties">Saved Properties</Link>
              <Link to="/tenant/roommates">Find Roommates</Link>
              <Link to="/tenant/applications">My Applications</Link>
            </div>

            <div className="tenant-footer-column">
              <h4>Your Account</h4>
              <Link to="/tenant/profile">My Profile</Link>
              <Link to="/tenant/chat">Messages</Link>
              <Link to="/tenant/create-report">Report an Issue</Link>
            </div>
          </div>

          <div className="tenant-footer-bottom">
            <p>
              © {new Date().getFullYear()} Roomie. All rights reserved.
            </p>

            <p className="tenant-footer-bottom-note">
              Making room for better living.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default TenantLayout;
