import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Page réservée aux utilisateurs connectés
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
