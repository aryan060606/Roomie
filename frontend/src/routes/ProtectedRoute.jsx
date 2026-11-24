
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { TOKEN_KEY } from "../services/api";

function ProtectedRoute({ allowedRole, children }) {
  const location = useLocation();
  const token = localStorage.getItem(TOKEN_KEY);

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("roomie_user") || "null");
  } catch {
    user = null;
  }

  if (!token || !user || !user.role) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("roomie_user");

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (user.role !== allowedRole) {
    const dashboards = {
      tenant: "/tenant/dashboard",
      owner: "/owner/dashboard",
      admin: "/admin/dashboard"
    };

    return <Navigate to={dashboards[user.role] || "/login"} replace />;
  }

  return children;
}

export default ProtectedRoute;
