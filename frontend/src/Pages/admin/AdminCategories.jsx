import { useEffect, useState } from "react";
import api, { errorMessage } from "../../services/api.js";
import DataTable from "../../components/DataTable.jsx";
import FormModal from "../../components/FormModal.jsx";
import ConfirmModal from "../../components/ConfirmModal.jsx";

const FIELDS = [
  { name: "nom", label: "Nom", required: true },
  { name: "description", label: "Description", type: "textarea" },
];

export default function AdminCategories() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // {} = création, objet = modification
  const [toDelete, setToDelete] = useState(null);

  const load = () =>
    api.get("/categories")
      .then(({ data }) => setRows(data))
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => { load(); }, []);

  const save = async (values) => {
    const body = { nom: values.nom, description: values.description || "" };
    if (editing._id) await api.put(`/categories/${editing._id}`, body);
    else await api.post("/categories", body);
    setEditing(null);
    load();
  };

  const remove = async () => {
    setError("");
    try {
      await api.delete(`/categories/${toDelete._id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setToDelete(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>Catégories</h2>
        <button className="btn" onClick={() => setEditing({})}>Ajouter une catégorie</button>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="toolbar" />
      <DataTable
        columns={[
          { key: "nom", label: "Nom" },
          { key: "description", label: "Description", render: (c) => c.description || <span className="muted">—</span> },
        ]}
        rows={rows}
        emptyText="Aucune catégorie."
        actions={(c) => (
          <>
            <button className="btn btn-outline btn-sm" onClick={() => setEditing(c)}>Modifier</button>
            <button className="btn btn-danger btn-sm" onClick={() => setToDelete(c)}>Supprimer</button>
          </>
        )}
      />

      <FormModal
        open={!!editing}
        title={editing?._id ? "Modifier la catégorie" : "Nouvelle catégorie"}
        fields={FIELDS}
        initialValues={editing || {}}
        onSubmit={save}
        onClose={() => setEditing(null)}
      />
      <ConfirmModal
        open={!!toDelete}
        title="Supprimer la catégorie"
        message={toDelete && `Supprimer « ${toDelete.nom} » ? Impossible si du matériel l'utilise encore.`}
        confirmLabel="Supprimer"
        danger
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
