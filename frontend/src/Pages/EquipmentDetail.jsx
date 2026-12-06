import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import ProductImage from "../components/ProductImage.jsx";
import FormBuilder from "../components/FormBuilder.jsx";
import { STATUT_MATERIEL } from "../utils/format.js";

const today = () => new Date().toISOString().slice(0, 10);

export default function EquipmentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/equipments/${id}`)
      .then(({ data }) => setEquipment(data))
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  const reserve = async ({ date_deb, date_fin }) => {
    if (date_fin <= date_deb) throw new Error("La date de fin doit être après la date de début");
    await api.post("/reservations", { equipement: id, date_deb, date_fin });
    navigate("/mes-reservations", { state: { message: "Réservation envoyée, en attente de validation." } });
  };

  if (error) return <div className="container"><p className="error">{error}</p><Link to="/">Retour au catalogue</Link></div>;
  if (!equipment) return <div className="container"><p className="loading">Chargement...</p></div>;

  const enMaintenance = equipment.statut === "maintenance";

  return (
    <div className="container">
      <p><Link to="/">← Retour au catalogue</Link></p>
      <div className="detail">
        <div className="card">
          <ProductImage equipment={equipment} size="detail" />
          <div className="page-header">
            <h2>{equipment.nom}</h2>
            <StatusBadge value={equipment.statut} labels={STATUT_MATERIEL} />
          </div>
          <p>{equipment.description || <span className="muted">Pas de description.</span>}</p>
          <dl>
            <dt>Catégorie</dt><dd>{equipment.categorie?.nom || "—"}</dd>
            <dt>Marque</dt><dd>{equipment.marque}</dd>
            <dt>Modèle</dt><dd>{equipment.modele}</dd>
            <dt>Année</dt><dd>{equipment.annee}</dd>
          </dl>
        </div>

        <div className="card">
          <h3>Réserver</h3>
          {!user ? (
            <p><Link to="/login">Connectez-vous</Link> pour réserver ce matériel.</p>
          ) : enMaintenance ? (
            <p className="muted">Ce matériel est en maintenance, il ne peut pas être réservé pour le moment.</p>
          ) : (
            <FormBuilder
              fields={[
                { name: "date_deb", label: "Date de début", type: "date", required: true },
                { name: "date_fin", label: "Date de fin", type: "date", required: true },
              ]}
              initialValues={{ date_deb: today() }}
              onSubmit={reserve}
              submitLabel="Demander la réservation"
            />
          )}
        </div>
      </div>
    </div>
  );
}
