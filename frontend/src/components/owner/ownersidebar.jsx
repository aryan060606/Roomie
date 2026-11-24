import React, { useState } from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  Users,
  MessageSquare,
  UserRound,
  Plus,
  Home,
  Menu,
  X
} from "lucide-react";

import "./ownersidebar.css";

function OwnerSidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    {
      name: "Dashboard",
      path: "/owner",
      icon: LayoutDashboard,
      end: true
    },
    {
      name: "My Properties",
      path: "/owner/properties",
      icon: Building2
    },
    {
      name: "Applicants",
      path: "/owner/applicants",
      icon: Users
    },
    {
      name: "Messages",
      path: "/owner/messages",
      icon: MessageSquare
    },
    {
      name: "My Profile",
      path: "/owner/profile",
      icon: UserRound
    }
  ];

  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      <button
        className="owner-hamburger"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      {isOpen && (
        <button
          className="owner-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`owner-sidebar ${isOpen ? "owner-sidebar-open" : ""}`}>
        <div className="owner-logo">
          <span className="owner-logo-icon">R</span>
          <span>
            roomie<span className="logo-dot">.</span>
          </span>
        </div>

        <div className="sidebar-label">
          OWNER MENU
        </div>

        <nav className="owner-nav">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end || false}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  isActive
                    ? "owner-nav-link active"
                    : "owner-nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <NavLink
            to="/owner/add-property"
            onClick={closeSidebar}
            className="add-property-btn"
          >
            <Plus size={18} />
            Add Property
          </NavLink>

          <div className="sidebar-home">
            <Home size={17} />
            <span>ROOMIE Owner Panel</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default OwnerSidebar;