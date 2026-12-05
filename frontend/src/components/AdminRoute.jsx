import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Page réservée aux administrateurs (le back vérifie aussi, ceci n'est que de l'affichage)
export default function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return isAdmin ? children : <Navigate to="/" replace />;
}
