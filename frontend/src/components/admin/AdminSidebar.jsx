import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Flag,
  LogOut,
  UserRound,
  Menu,
  X
} from "lucide-react";

import "./AdminSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "User Management", path: "/admin/users", icon: Users },
    { name: "Listing Management", path: "/admin/listings", icon: Building2 },
    { name: "Report Management", path: "/admin/reports", icon: Flag },
    { name: "My Profile", path: "/admin/profile", icon: UserRound }
  ];

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const goToWebsite = () => {
    setIsOpen(false);
    navigate("/");
  };

  return (
    <>
      <button
        className="admin-mobile-menu-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close admin menu" : "Open admin menu"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${isOpen ? "open" : ""}`}>
        <div className="admin-sidebar-logo">
          <div className="admin-logo-icon">R</div>
          <span>roomie<span className="admin-logo-dot">.</span></span>
        </div>

        <div className="admin-sidebar-menu">
          <p className="admin-sidebar-label">ADMIN MENU</p>

          <nav>
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/admin"}
                  className={({ isActive }) =>
                    isActive ? "admin-nav-link active" : "admin-nav-link"
                  }
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-bottom">
          <button
            className="admin-sidebar-logout"
            onClick={goToWebsite}
          >
            <LogOut size={19} />
            <span>Back to Website</span>
          </button>

          <div className="admin-sidebar-footer">
            <Building2 size={18} />
            <span>ROOMIE Admin Panel</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;