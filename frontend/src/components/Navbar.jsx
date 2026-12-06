import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">LOCAMAT</Link>
      <div className="links">
        {user && <NavLink to="/" end>Catalogue</NavLink>}
        {user && <NavLink to="/mes-reservations">Mes réservations</NavLink>}
        {isAdmin && <NavLink to="/admin/materiel">Matériel</NavLink>}
        {isAdmin && <NavLink to="/admin/categories">Catégories</NavLink>}
        {isAdmin && <NavLink to="/admin/reservations">Réservations</NavLink>}
        {isAdmin && <NavLink to="/admin/usage">Suivi d'usage</NavLink>}
        {isAdmin && <NavLink to="/admin/utilisateurs">Utilisateurs</NavLink>}
      </div>
      <div className="user">
        {user ? (
          <>
            <NavLink to="/profil">{user.prenom} ({user.role})</NavLink>
            <button className="btn btn-outline btn-sm" onClick={handleLogout}>Déconnexion</button>
          </>
        ) : (
          <>
            <Link to="/login">Connexion</Link>
            <Link to="/register">Inscription</Link>
          </>
        )}
      </div>
    </nav>
  );
}
