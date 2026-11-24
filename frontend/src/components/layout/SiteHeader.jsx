import React from "react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import "../../styles/header.css";

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-container">

        
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-icon">R</span>
          <span className="brand-name">roomie<span>.</span></span>
        </Link>

        
        <nav className="desktop-navigation">
          <NavLink to="/" end>Home</NavLink>
          <a href="#explore">Explore</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#for-owners">For Owners</a>
        </nav>

       
        <div className="header-actions">
          <Link to="/login" className="header-login">
            Log In
          </Link>

          <Link to="/register" className="header-signup">
            Get Started
          </Link>
        </div>

       
        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

  
      {menuOpen && (
        <nav className="mobile-navigation">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <a href="#explore" onClick={closeMenu}>Explore</a>
          <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
          <a href="#for-owners" onClick={closeMenu}>For Owners</a>
          <Link to="/login" onClick={closeMenu}>Log In</Link>
          <Link to="/register" onClick={closeMenu}>Get Started</Link>
        </nav>
      )}
    </header>
  );
}

export default SiteHeader;
