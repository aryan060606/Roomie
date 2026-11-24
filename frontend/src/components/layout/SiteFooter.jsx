
import React from "react";
import { Link } from "react-router-dom";
import { Home, Mail, MapPin } from "lucide-react";
import "../../styles/footer.css";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-container">

        {/* Brand Information */}
        <div className="footer-brand">
          <Link to="/" className="brand-logo">
            <span className="brand-icon">R</span>
            <span className="brand-name">
              roomie<span>.</span>
            </span>
          </Link>

          <p>
            Find Your Space. Find Your People.
            <br />
            Making it easier to find a place and people
            to call home.
          </p>
        </div>

        {/* Explore Links */}
        <div className="footer-column">
          <h3>Explore</h3>
          <a href="/#explore">Find Properties</a>
          <a href="/#explore">Find Roommates</a>
          <a href="/#how-it-works">How It Works</a>
        </div>

        {/* For Owners */}
        <div className="footer-column">
          <h3>For Property Owners</h3>
          <a href="/#for-owners">List Your Property</a>
          <Link to="/login">Owner Login</Link>
        </div>

        {/* Contact */}
        <div className="footer-column footer-contact">
          <h3>Contact</h3>

          <p>
            <Mail size={16} />
            <span>support@roomie.com</span>
          </p>

          <p>
            <MapPin size={16} />
            <span>Palampur, Himachal Pradesh</span>
          </p>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p>
            © {new Date().getFullYear()} Roomie. All rights reserved.
          </p>

          <div className="footer-bottom-links">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
