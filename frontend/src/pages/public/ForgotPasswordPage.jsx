
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, KeyRound } from "lucide-react";
import { api } from "../../services/api";
import "../../styles/forgot-password.css";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/api/auth/forgot-password", {
        email: email.trim(),
      });

      setSuccess(
        response.data.message ||
          "If an account exists with this email, a password reset link will be sent."
      );
    } catch (err) {
      const responseData = err.response?.data;

      setError(
        responseData?.message ||
          responseData?.error ||
          "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-container">
        <div className="forgot-brand">
          <h1>Roomie<span>.</span></h1>
          <p>Find Your Space. Find Your People.</p>
        </div>

        <div className="forgot-card">
          <div className="forgot-icon">
            <KeyRound size={28} />
          </div>

          <div className="forgot-heading">
            <h2>Forgot Password?</h2>
            <p>
              Don't worry! Enter your registered email address
              and we'll help you reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="forgot-input-group">
              <label htmlFor="forgot-email">Email Address</label>

              <div className="forgot-input-wrapper">
                <Mail size={19} />

                <input
                  id="forgot-email"
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={loading}
                />
              </div>
            </div>

            {error && (
              <p className="forgot-error" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="forgot-success" role="status">
                {success}
              </p>
            )}

            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              {loading ? "Sending Reset Link..." : "Send Reset Link"}
            </button>
          </form>

          <Link to="/login" className="forgot-back-link">
            <ArrowLeft size={17} />
            Back to Login
          </Link>
        </div>

        <p className="forgot-footer">
          © 2026 Roomie. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
