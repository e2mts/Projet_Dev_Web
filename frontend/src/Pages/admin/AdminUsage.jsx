import { useState } from "react";
import { Link } from "react-router-dom";
import useList from "../../components/useList.js";
import DataTable from "../../components/DataTable.jsx";
import Pagination from "../../components/Pagination.jsx";
import { formatDate, ACTION_USAGE, toOptions } from "../../utils/format.js";

// Historique des sorties, retours, pannes et maintenances (lecture seule).
// Les entrées se créent depuis la page Réservations (bouton « Suivi »).
export default function AdminUsage() {
  const [action, setAction] = useState("");
  const { rows, page, pages, setPage, error, loading } = useList(
    "/usage-logs",
    action ? { action } : {}
  );

  const columns = [
    { key: "date", label: "Date", render: (l) => formatDate(l.date) },
    { key: "action", label: "Action", render: (l) => <span className="tag">{ACTION_USAGE[l.action] || l.action}</span> },
    {
      key: "equipement",
      label: "Matériel",
      render: (l) => l.equipement ? <Link to={`/materiel/${l.equipement._id}`}>{l.equipement.nom}</Link> : "—",
    },
    {
      key: "utilisateur",
      label: "Client",
      render: (l) => l.utilisateur ? `${l.utilisateur.prenom} ${l.utilisateur.nom}` : "—",
    },
    { key: "note", label: "Note", render: (l) => l.note || <span className="muted">—</span> },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h2>Suivi d'usage</h2>
        <Link to="/admin/reservations">← Réservations</Link>
      </div>

      <div className="toolbar">
        <div className="filters">
          <select value={action} onChange={(e) => { setPage(1); setAction(e.target.value); }}>
            <option value="">Toutes les actions</option>
            {toOptions(ACTION_USAGE).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="loading">Chargement...</p>}

      <DataTable columns={columns} rows={rows} emptyText="Aucun suivi enregistré." />
      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}
