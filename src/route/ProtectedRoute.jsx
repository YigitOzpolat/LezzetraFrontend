import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthorized, loading } = useContext(AuthContext);

  if (loading) return <p>Yükleniyor...</p>; // state hazır olana kadar bekle

  if (!user) return <Navigate to="/login" />;
  if (!isAuthorized(allowedRoles)) return <Navigate to="/unauthorized" />;

  return children;
};

export default ProtectedRoute;
