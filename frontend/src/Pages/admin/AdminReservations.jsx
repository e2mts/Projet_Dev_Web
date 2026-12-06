import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../services/api.js";
import useList from "../../components/useList.js";
import DataTable from "../../components/DataTable.jsx";
import Pagination from "../../components/Pagination.jsx";
import FormModal from "../../components/FormModal.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { formatDate, STATUT_RESERVATION, ACTION_USAGE, toOptions } from "../../utils/format.js";

const USAGE_FIELDS = [
  { name: "action", label: "Action", type: "select", required: true, options: toOptions(ACTION_USAGE) },
  { name: "note", label: "Note", type: "textarea" },
];

export default function AdminReservations() {
  const [statut, setStatut] = useState("");
  const [usageFor, setUsageFor] = useState(null);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");

  const { rows, page, pages, setPage, error, loading, reload } = useList(
    "/reservations",
    statut ? { statut } : {}
  );

  const changeStatut = async (r, newStatut) => {
    setActionError("");
    setMessage("");
    try {
      await api.patch(`/reservations/${r._id}`, { statut: newStatut });
      setMessage(`Réservation passée à « ${STATUT_RESERVATION[newStatut]} ».`);
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  const saveUsage = async ({ action, note }) => {
    await api.post("/usage-logs", { reservation: usageFor._id, action, note });
    setUsageFor(null);
    setMessage(`Action « ${ACTION_USAGE[action]} » enregistrée.`);
    reload();
  };

  const columns = [
    {
      key: "utilisateur",
      label: "Client",
      render: (r) => r.utilisateur ? `${r.utilisateur.prenom} ${r.utilisateur.nom}` : <span className="muted">Supprimé</span>,
    },
    {
      key: "equipement",
      label: "Matériel",
      render: (r) => r.equipement ? <Link to={`/materiel/${r.equipement._id}`}>{r.equipement.nom}</Link> : "—",
    },
    { key: "dates", label: "Dates", render: (r) => `${formatDate(r.date_deb)} → ${formatDate(r.date_fin)}` },
    {
      key: "statut",
      label: "Statut",
      render: (r) => (
        <select value={r.statut} onChange={(e) => changeStatut(r, e.target.value)} aria-label="Statut">
          {toOptions(STATUT_RESERVATION).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ),
    },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h2>Réservations</h2>
        <Link to="/admin/usage">Voir le suivi d'usage →</Link>
      </div>

      <div className="toolbar">
        <div className="filters">
          <select value={statut} onChange={(e) => { setPage(1); setStatut(e.target.value); }}>
            <option value="">Tous les statuts</option>
            {toOptions(STATUT_RESERVATION).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        {statut && <StatusBadge value={statut} labels={STATUT_RESERVATION} />}
      </div>

      {message && <p className="success">{message}</p>}
      {(error || actionError) && <p className="error">{error || actionError}</p>}
      {loading && <p className="loading">Chargement...</p>}

      <DataTable
        columns={columns}
        rows={rows}
        emptyText="Aucune réservation."
        actions={(r) => r.statut !== "annulee" && (
          <button className="btn btn-outline btn-sm" onClick={() => setUsageFor(r)}>Suivi</button>
        )}
      />
      <Pagination page={page} pages={pages} onChange={setPage} />

      <FormModal
        open={!!usageFor}
        title={usageFor && `Suivi : ${usageFor.equipement?.nom || "matériel"}`}
        fields={USAGE_FIELDS}
        initialValues={{ action: "sortie" }}
        onSubmit={saveUsage}
        onClose={() => setUsageFor(null)}
        submitLabel="Enregistrer"
      />
    </div>
  );
}
