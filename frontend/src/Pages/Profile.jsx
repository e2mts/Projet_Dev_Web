import { useEffect, useState } from "react";
import api, { errorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import FormBuilder from "../components/FormBuilder.jsx";

const PROFILE_FIELDS = [
  { name: "prenom", label: "Prénom", required: true },
  { name: "nom", label: "Nom", required: true },
  { name: "mail", label: "Mail", type: "email", required: true },
  { name: "telephone", label: "Téléphone", type: "tel" },
  { name: "adresse", label: "Adresse", required: true },
  { name: "ville", label: "Ville", required: true },
  { name: "code_postal", label: "Code postal", required: true },
];

const PASSWORD_FIELDS = [
  { name: "mot_de_passe", label: "Nouveau mot de passe (8 caractères min.)", type: "password", required: true },
  { name: "confirmation", label: "Confirmer le mot de passe", type: "password", required: true },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pwdKey, setPwdKey] = useState(0); // pour vider le formulaire du mot de passe

  useEffect(() => {
    api.get("/auth/me")
      .then(({ data }) => setProfile(data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const saveProfile = async (values) => {
    setMessage("");
    const body = Object.fromEntries(PROFILE_FIELDS.map((f) => [f.name, values[f.name] ?? ""]));
    const { data } = await api.put(`/users/${user._id}`, body);
    setProfile(data);
    updateUser(data);
    setMessage("Profil mis à jour.");
  };

  const savePassword = async ({ mot_de_passe, confirmation }) => {
    setMessage("");
    if (mot_de_passe !== confirmation) throw new Error("Les deux mots de passe ne correspondent pas");
    if (mot_de_passe.length < 8) throw new Error("Mot de passe de 8 caractères minimum");
    await api.put(`/users/${user._id}`, { mot_de_passe });
    setPwdKey((k) => k + 1);
    setMessage("Mot de passe modifié.");
  };

  if (error) return <div className="container"><p className="error">{error}</p></div>;
  if (!profile) return <div className="container"><p className="loading">Chargement...</p></div>;

  return (
    <div className="container">
      <div className="page-header">
        <h2>Mon profil</h2>
        <span className={`badge ${profile.role}`}>{profile.role}</span>
      </div>
      {message && <p className="success">{message}</p>}

      <div className="detail">
        <div className="card">
          <h3>Mes informations</h3>
          <FormBuilder fields={PROFILE_FIELDS} initialValues={profile} onSubmit={saveProfile} />
        </div>
        <div className="card">
          <h3>Mot de passe</h3>
          <FormBuilder key={pwdKey} fields={PASSWORD_FIELDS} onSubmit={savePassword} submitLabel="Changer le mot de passe" />
        </div>
      </div>
    </div>
  );
}
