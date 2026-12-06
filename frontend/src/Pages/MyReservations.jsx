import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api, { errorMessage } from "../services/api.js";
import useList from "../components/useList.js";
import DataTable from "../components/DataTable.jsx";
import Pagination from "../components/Pagination.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { formatDate, STATUT_RESERVATION, toOptions } from "../utils/format.js";

const ANNULABLES = ["en_attente", "confirmee"];

export default function MyReservations() {
  const location = useLocation();
  const [statut, setStatut] = useState("");
  const [toCancel, setToCancel] = useState(null);
  const [message, setMessage] = useState(location.state?.message || "");
  const [actionError, setActionError] = useState("");

  const { rows, page, pages, setPage, error, loading, reload } = useList(
    "/reservations",
    statut ? { statut } : {}
  );

  const cancel = async () => {
    setActionError("");
    try {
      await api.patch(`/reservations/${toCancel._id}`, { statut: "annulee" });
      setMessage("Réservation annulée.");
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setToCancel(null);
    }
  };

  const columns = [
    {
      key: "equipement",
      label: "Matériel",
      render: (r) => r.equipement
        ? <Link to={`/materiel/${r.equipement._id}`}>{r.equipement.nom}</Link>
        : <span className="muted">Matériel supprimé</span>,
    },
    { key: "date_deb", label: "Début", render: (r) => formatDate(r.date_deb) },
    { key: "date_fin", label: "Fin", render: (r) => formatDate(r.date_fin) },
    { key: "statut", label: "Statut", render: (r) => <StatusBadge value={r.statut} labels={STATUT_RESERVATION} /> },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h2>Mes réservations</h2>
        <Link to="/" className="btn">Nouvelle réservation</Link>
      </div>

      <div className="toolbar">
        <div className="filters">
          <select value={statut} onChange={(e) => { setPage(1); setStatut(e.target.value); }}>
            <option value="">Tous les statuts</option>
            {toOptions(STATUT_RESERVATION).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {message && <p className="success">{message}</p>}
      {(error || actionError) && <p className="error">{error || actionError}</p>}
      {loading && <p className="loading">Chargement...</p>}

      <DataTable
        columns={columns}
        rows={rows}
        emptyText="Vous n'avez aucune réservation."
        actions={(r) => ANNULABLES.includes(r.statut) && (
          <button className="btn btn-danger btn-sm" onClick={() => setToCancel(r)}>Annuler</button>
        )}
      />
      <Pagination page={page} pages={pages} onChange={setPage} />

      <ConfirmModal
        open={!!toCancel}
        title="Annuler la réservation"
        message={toCancel && `Annuler la réservation de « ${toCancel.equipement?.nom || "ce matériel"} » du ${formatDate(toCancel.date_deb)} ?`}
        confirmLabel="Oui, annuler"
        danger
        onConfirm={cancel}
        onCancel={() => setToCancel(null)}
      />
    </div>
  );
}
