
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, ArrowLeft, SearchX } from "lucide-react";
import "../../styles/not-found.css";

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="not-found-page">
      <div className="not-found-container">

        <div className="not-found-illustration">
          <SearchX size={75} strokeWidth={1.5} />
          <span>404</span>
        </div>

        <div className="not-found-content">
          <span className="not-found-eyebrow">
            PAGE NOT FOUND
          </span>

          <h1>Oops! Lost Your Way?</h1>

          <p>
            The page you're looking for doesn't exist,
            may have been moved, or is temporarily unavailable.
            Don't worry, let's get you back home.
          </p>

          <div className="not-found-actions">
            <Link to="/" className="not-found-home-button">
              <Home size={19} />
              Go to Homepage
            </Link>

            <button
              type="button"
              className="not-found-back-button"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={19} />
              Go Back
            </button>
          </div>
        </div>

        <div className="not-found-brand">
          <strong>Roomie<span>.</span></strong>
          <p>Find Your Space. Find Your People.</p>
        </div>

      </div>
    </div>
  );
}

export default NotFoundPage;
