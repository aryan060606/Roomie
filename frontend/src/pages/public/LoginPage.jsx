
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { api, TOKEN_KEY } from "../../services/api";
import "../../styles/login.css";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [notice, setNotice] = useState(location.state?.message || "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", {
        email: email.trim(),
        password,
      });

      const token = response.data.access_token;
      const user = response.data.user;

      if (!token || !user?.role) {
        setError("Invalid login response from server.");
        return;
      }

      const role = user.role.toLowerCase();

      const dashboardRoutes = {
        tenant: "/tenant/dashboard",
        owner: "/owner/dashboard",
        admin: "/admin/dashboard",
      };

      const destination = dashboardRoutes[role];

      if (!destination) {
        setError("Your account has an unsupported role.");
        return;
      }

      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem("roomie_user", JSON.stringify(user));

      navigate(destination, { replace: true });
    } catch (err) {
      const responseData = err.response?.data;

      setError(
        responseData?.message ||
          responseData?.error ||
          "Login failed. Please check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-brand">
          <h1>Roomie<span>.</span></h1>
          <p>Find Your Space. Find Your People.</p>
        </div>

        <div className="login-card">
          <div className="login-heading">
            <h2>Welcome Back!</h2>
            <p>Sign in to continue your Roomie journey.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-input-group">
              <label htmlFor="email">Email Address</label>
              <div className="login-input-wrapper">
                <Mail size={19} />
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="login-input-group">
              <label htmlFor="password">Password</label>
              <div className="login-input-wrapper">
                <Lock size={19} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            {notice && (
              <p className="login-notice" role="status">
                {notice}
              </p>
            )}

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="login-register">
            Don't have an account?
            {" "}
            <Link to="/register">Create Account</Link>
          </div>
        </div>

        <p className="login-footer">
          © 2026 Roomie. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
