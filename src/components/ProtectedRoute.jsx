import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, customer, role } = useAuth();

  if (!token || !customer) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/my-parcels" replace />;

  return children;
}
