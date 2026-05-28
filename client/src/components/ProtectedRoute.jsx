import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");
  let user = null;

  if (userString) {
    try {
      user = JSON.parse(userString);
    } catch (e) {
      console.error("Error parsing user from localStorage", e);
    }
  }

  // 1. Not logged in
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Logged in, check role authorization
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their default dashboard based on their role
    if (user.role === "ADMIN") {
      return <Navigate to="/admin" replace />;
    } else if (user.role === "HR") {
      return <Navigate to="/hr" replace />;
    } else {
      return <Navigate to="/employee" replace />;
    }
  }

  // 3. Authorized
  return children;
};

export default ProtectedRoute;
