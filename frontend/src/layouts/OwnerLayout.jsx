
import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Home,
  Building2,
  PlusCircle,
  Users,
  MessageSquare,
  UserCircle,
  LogOut,
  ChevronRight
} from "lucide-react";
import { logoutUser } from "../services/auth";
import "../styles/owner-layout.css";

function OwnerLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { name: "Dashboard", path: "/owner/dashboard", icon: Home },
    { name: "My Properties", path: "/owner/properties", icon: Building2 },
    { name: "Add Property", path: "/owner/properties/add", icon: PlusCircle },
    { name: "Applicants", path: "/owner/applicants", icon: Users },
    { name: "Inbox", path: "/owner/inbox", icon: MessageSquare },
    { name: "My Profile", path: "/owner/profile", icon: UserCircle }
  ];

  const isActiveLink = (path) => {
    if (path === "/owner/properties") {
      return (
        location.pathname === path ||
        location.pathname.startsWith("/owner/properties/")
      );
    }

    return location.pathname === path;
  };

  const handleLogout = () => {
    closeMenu();
    logoutUser();
  };

  return (
    <div className="owner-layout">
      <header className="owner-navbar">
        <div className="owner-navbar-container">
          <NavLink
            to="/owner/dashboard"
            className="owner-brand"
            onClick={closeMenu}
          >
            <span className="owner-brand-icon">
              <Home size={22} />
            </span>
            <span>Roomie</span>
            <span className="owner-brand-label">Owner</span>
          </NavLink>

          <nav className="owner-desktop-nav">
            {navLinks.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={() =>
                    `owner-nav-link ${isActiveLink(link.path) ? "active" : ""}`
                  }
                >
                  <Icon size={17} />
                  <span>{link.name}</span>
                </NavLink>
              );
            })}
          </nav>

          <button
            className="owner-mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          className="owner-mobile-overlay"
          onClick={closeMenu}
        />
      )}

      <aside className={`owner-mobile-drawer ${menuOpen ? "open" : ""}`}>
        <div className="owner-drawer-header">
          <span>Owner Menu</span>
          <button onClick={closeMenu} aria-label="Close menu">
            <X size={22} />
          </button>
        </div>

        <nav className="owner-mobile-nav">
          {navLinks.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={closeMenu}
                className={() =>
                  `owner-mobile-nav-link ${isActiveLink(link.path) ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{link.name}</span>
                <ChevronRight size={17} />
              </NavLink>
            );
          })}
        </nav>

        <div className="owner-drawer-footer">
          <span>Manage your properties with Roomie</span>
          <button
            type="button"
            className="owner-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="owner-page-content">
        {children}
      </main>

      <footer className="owner-footer">
        <div className="owner-footer-container">
          <div className="owner-footer-brand">
            <NavLink to="/owner/dashboard" className="owner-footer-logo">
              <span className="owner-footer-logo-icon">
                <Home size={21} />
              </span>
              <span>Roomie</span>
            </NavLink>

            <p>
              Your space, your community. Manage properties and connect
              with the right tenants through Roomie.
            </p>
          </div>

          <div className="owner-footer-links">
            <h3>Property Management</h3>
            <NavLink to="/owner/properties">My Properties</NavLink>
            <NavLink to="/owner/properties/add">Add Property</NavLink>
            <NavLink to="/owner/applicants">Applicants</NavLink>
          </div>

          <div className="owner-footer-links">
            <h3>Account & Support</h3>
            <NavLink to="/owner/profile">My Profile</NavLink>
            <NavLink to="/owner/inbox">Messages</NavLink>
            <NavLink to="/owner/dashboard">Owner Dashboard</NavLink>
            <button
              type="button"
              className="owner-logout-button"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="owner-footer-bottom">
          <p>© {new Date().getFullYear()} Roomie. All rights reserved.</p>
          <span>Made for better living.</span>
        </div>
      </footer>
    </div>
  );
}

export default OwnerLayout;
