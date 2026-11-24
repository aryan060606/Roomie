
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Building2,
  Home,
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/register.css";

function RegisterPage() {
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState("tenant");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!formData.terms) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/api/auth/register", {
        full_name: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirm_password: formData.confirmPassword,
        role: accountType,
      });

     navigate("/login", {
  state: {
    message:
      "Your account has been created. Please check your email and verify your account before signing in.",
    email: formData.email.trim(),
  },
});
    } catch (err) {
      const responseData = err.response?.data;

      const validationErrors = responseData?.errors;

      if (validationErrors && typeof validationErrors === "object") {
        const firstError = Object.values(validationErrors).flat()[0];
        setError(
          typeof firstError === "string"
            ? firstError
            : "Please check your registration details."
        );
      } else {
        setError(
          responseData?.message ||
            responseData?.error ||
            "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-heading">
          <h1>Create Your <span>Roomie</span> Account</h1>
          <p>Join our community and find your perfect place.</p>
        </div>

        <div className="register-card">
          <h2>Get Started</h2>
          <p className="register-subtitle">
            Choose your account type to continue.
          </p>

          <div className="account-type-selection">
            <button
              type="button"
              className={`account-type-card ${
                accountType === "tenant" ? "active" : ""
              }`}
              onClick={() => setAccountType("tenant")}
            >
              <Home size={25} />
              <strong>Tenant</strong>
              <span>Find your perfect home</span>
            </button>

            <button
              type="button"
              className={`account-type-card ${
                accountType === "owner" ? "active" : ""
              }`}
              onClick={() => setAccountType("owner")}
            >
              <Building2 size={25} />
              <strong>Property Owner</strong>
              <span>List your property</span>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="register-input-group">
              <label>Full Name</label>
              <div className="register-input-wrapper">
                <UserRound size={19} />
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>Email Address</label>
              <div className="register-input-wrapper">
                <Mail size={19} />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>Phone Number</label>
              <div className="register-input-wrapper">
                <Phone size={19} />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>Password</label>
              <div className="register-input-wrapper">
                <Lock size={19} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="register-input-group">
              <label>Confirm Password</label>
              <div className="register-input-wrapper">
                <Lock size={19} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="register-password-toggle"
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

            <label className="register-terms">
              <input
                type="checkbox"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
              />
              <span>
                I agree to the Terms and Conditions and Privacy Policy.
              </span>
            </label>

            {error && (
              <p className="register-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="register-login">
            Already have an account? <Link to="/login">Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
