
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle,
  XCircle,
  LoaderCircle,
  Mail
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/verify-email.css";

function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setStatus("error");
      setMessage("Email verification token is missing.");
      return;
    }

    let active = true;

    const verifyEmail = async () => {
      try {
        const response = await api.get("/api/auth/verify-email", {
          params: { token }
        });

        if (active) {
          setStatus("success");
          setMessage(
            response.data.message ||
            "Your email has been verified successfully."
          );
        }
      } catch (error) {
        if (active) {
          setStatus("error");
          setMessage(
            error.response?.data?.message ||
            "Email verification failed. Your link may be invalid or expired."
          );
        }
      }
    };

    verifyEmail();

    return () => {
      active = false;
    };
  }, [searchParams]);

  const handleResend = async (e) => {
    e.preventDefault();
    setResendMessage("");
    setResendError("");

    if (!email.trim()) {
      setResendError("Please enter your email address.");
      return;
    }

    setResendLoading(true);

    try {
      const response = await api.post(
        "/api/auth/resend-verification",
        { email: email.trim() }
      );

      setResendMessage(
        response.data.message ||
        "Please check your email for a new verification link."
      );
    } catch (error) {
      setResendError(
        error.response?.data?.message ||
        "Unable to resend verification email. Please try again."
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="verify-page">
      <div className="verify-container">
        <div className="verify-brand">
          <h1>Roomie<span>.</span></h1>
          <p>Find Your Space. Find Your People.</p>
        </div>

        <div className="verify-card">
          <div className={`verify-icon ${status}`}>
            {status === "loading" && <LoaderCircle size={30} />}
            {status === "success" && <CheckCircle size={30} />}
            {status === "error" && <XCircle size={30} />}
          </div>

          <div className="verify-heading">
            <h2>
              {status === "loading" && "Verifying Your Email"}
              {status === "success" && "Email Verified!"}
              {status === "error" && "Verification Failed"}
            </h2>

            <p>
              {status === "loading" &&
                "Please wait while we verify your email address."}
              {status !== "loading" && message}
            </p>
          </div>

          {status === "success" && (
            <Link to="/login" className="verify-button">
              Continue to Login
            </Link>
          )}

          {status === "error" && (
            <div className="verify-resend">
              <p>Need a new verification link?</p>

              <form onSubmit={handleResend}>
                <div className="verify-email-input">
                  <Mail size={18} />
                  <input
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {resendError && (
                  <p className="verify-resend-error" role="alert">
                    {resendError}
                  </p>
                )}

                {resendMessage && (
                  <p className="verify-resend-success" role="status">
                    {resendMessage}
                  </p>
                )}

                <button
                  type="submit"
                  className="verify-button verify-resend-button"
                  disabled={resendLoading}
                >
                  {resendLoading
                    ? "Sending..."
                    : "Resend Verification Email"}
                </button>
              </form>

              <Link to="/login" className="verify-back-link">
                Back to Login
              </Link>
            </div>
          )}

          {status === "loading" && (
            <div className="verify-loading">
              <Mail size={18} />
              <span>Connecting to Roomie...</span>
            </div>
          )}
        </div>

        <p className="verify-footer">
          © 2026 Roomie. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default VerifyEmailPage;
