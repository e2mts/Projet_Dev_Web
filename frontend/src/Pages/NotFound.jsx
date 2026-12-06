import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container">
      <div className="card auth-box">
        <h2>Page introuvable</h2>
        <p className="muted">Cette page n'existe pas ou a été déplacée.</p>
        <Link to="/" className="btn">Retour au catalogue</Link>
      </div>
    </div>
  );
}
