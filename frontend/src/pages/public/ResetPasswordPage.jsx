
import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Eye, EyeOff, KeyRound } from "lucide-react";
import { api } from "../../services/api";
import "../../styles/reset-password.css";

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const token = searchParams.get("token");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Password reset token is missing. Please request a new reset link.");
      return;
    }

    if (!password || !confirmPassword) {
      setError("Please fill in both password fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/api/auth/reset-password", {
        token,
        new_password: password,
      });

      setSuccess(
        response.data.message ||
          "Your password has been updated successfully."
      );

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2500);
    } catch (err) {
      const responseData = err.response?.data;

      setError(
        responseData?.message ||
          responseData?.error ||
          "Unable to reset your password. Your link may be invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-container">
        <div className="reset-brand">
          <h1>Roomie<span>.</span></h1>
          <p>Find Your Space. Find Your People.</p>
        </div>

        <div className="reset-card">
          <div className="reset-icon">
            <KeyRound size={28} />
          </div>

          <div className="reset-heading">
            <h2>Create New Password</h2>
            <p>
              Choose a strong password to keep your Roomie
              account safe and secure.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="reset-input-group">
              <label htmlFor="new-password">New Password</label>

              <div className="reset-input-wrapper">
                <Lock size={19} />

                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  disabled={loading || Boolean(success)}
                />

                <button
                  type="button"
                  className="reset-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle new password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="reset-input-group">
              <label htmlFor="confirm-new-password">
                Confirm New Password
              </label>

              <div className="reset-input-wrapper">
                <Lock size={19} />

                <input
                  id="confirm-new-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  disabled={loading || Boolean(success)}
                />

                <button
                  type="button"
                  className="reset-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <p className="reset-password-hint">
              Password must contain at least 8 characters.
            </p>

            {error && (
              <p className="reset-error" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="reset-success" role="status">
                {success} Redirecting you to login...
              </p>
            )}

            <button
              type="submit"
              className="reset-submit"
              disabled={loading || Boolean(success)}
            >
              {loading
                ? "Updating Password..."
                : success
                  ? "Password Updated"
                  : "Update Password"}
            </button>
          </form>

          <Link to="/login" className="reset-back-link">
            Back to Login
          </Link>
        </div>

        <p className="reset-footer">
          © 2026 Roomie. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
