import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../services/api.js";

const FIELDS = [
  ["prenom", "Prénom", "text"],
  ["nom", "Nom", "text"],
  ["mail", "Mail", "email"],
  ["mot_de_passe", "Mot de passe (8 caractères min.)", "password"],
  ["telephone", "Téléphone", "tel"],
  ["adresse", "Adresse", "text"],
  ["ville", "Ville", "text"],
  ["code_postal", "Code postal", "text"],
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({});
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="auth-box card">
      <h2>Inscription</h2>
      <form className="form" onSubmit={submit}>
        {FIELDS.map(([name, label, type]) => (
          <div className="field" key={name}>
            <label>{label}</label>
            <input name={name} type={type} value={form[name] || ""} onChange={change} required />
          </div>
        ))}
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">Créer mon compte</button>
      </form>
      <p>Déjà inscrit ? <Link to="/login">Connexion</Link></p>
    </div>
  );
}
