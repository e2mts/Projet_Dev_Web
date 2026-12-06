import { useState } from "react";
import api, { errorMessage } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import useList from "../../components/useList.js";
import DataTable from "../../components/DataTable.jsx";
import SearchBar from "../../components/SearchBar.jsx";
import Pagination from "../../components/Pagination.jsx";
import ConfirmModal from "../../components/ConfirmModal.jsx";

const ROLES = { user: "Utilisateur", admin: "Administrateur" };

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [role, setRole] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [roleChange, setRoleChange] = useState(null); // { user, role }
  const [actionError, setActionError] = useState("");

  const { rows, page, pages, setPage, onSearch, error, loading, reload } = useList(
    "/users",
    role ? { role } : {}
  );

  const run = async (fn) => {
    setActionError("");
    try {
      await fn();
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  const confirmRole = () => run(async () => {
    await api.put(`/users/${roleChange.user._id}`, { role: roleChange.role });
    setRoleChange(null);
  }).finally(() => setRoleChange(null));

  const confirmDelete = () => run(async () => {
    await api.delete(`/users/${toDelete._id}`);
  }).finally(() => setToDelete(null));

  const columns = [
    { key: "nom", label: "Nom", render: (u) => `${u.prenom} ${u.nom}` },
    { key: "mail", label: "Mail" },
    { key: "ville", label: "Ville" },
    {
      key: "role",
      label: "Rôle",
      render: (u) => u._id === me._id
        ? <span className="badge admin">{ROLES[u.role]} (vous)</span>
        : (
          <select value={u.role} onChange={(e) => setRoleChange({ user: u, role: e.target.value })} aria-label="Rôle">
            {Object.entries(ROLES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ),
    },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h2>Utilisateurs</h2>
      </div>

      <div className="toolbar">
        <SearchBar onChange={onSearch} placeholder="Rechercher un nom ou un mail..." />
        <div className="filters">
          <select value={role} onChange={(e) => { setPage(1); setRole(e.target.value); }}>
            <option value="">Tous les rôles</option>
            {Object.entries(ROLES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      {(error || actionError) && <p className="error">{error || actionError}</p>}
      {loading && <p className="loading">Chargement...</p>}

      <DataTable
        columns={columns}
        rows={rows}
        emptyText="Aucun utilisateur."
        actions={(u) => u._id !== me._id && (
          <button className="btn btn-danger btn-sm" onClick={() => setToDelete(u)}>Supprimer</button>
        )}
      />
      <Pagination page={page} pages={pages} onChange={setPage} />

      <ConfirmModal
        open={!!roleChange}
        title="Changer le rôle"
        message={roleChange && `Passer ${roleChange.user.prenom} ${roleChange.user.nom} en « ${ROLES[roleChange.role]} » ?`}
        onConfirm={confirmRole}
        onCancel={() => setRoleChange(null)}
      />
      <ConfirmModal
        open={!!toDelete}
        title="Supprimer l'utilisateur"
        message={toDelete && `Supprimer le compte de ${toDelete.prenom} ${toDelete.nom} ? Impossible s'il a des réservations en cours.`}
        confirmLabel="Supprimer"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
