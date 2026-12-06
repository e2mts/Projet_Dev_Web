import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../services/api.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mail, setMail] = useState("");
  const [mdp, setMdp] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(mail, mdp);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="auth-box card">
      <h2>Connexion</h2>
      <form className="form" onSubmit={submit}>
        <div className="field">
          <label>Mail</label>
          <input type="email" value={mail} onChange={(e) => setMail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Mot de passe</label>
          <input type="password" value={mdp} onChange={(e) => setMdp(e.target.value)} required />
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">Se connecter</button>
      </form>
      <p>Pas de compte ? <Link to="/register">Inscription</Link></p>
    </div>
  );
}
