import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../services/api.js";
import useList from "../../components/useList.js";
import DataTable from "../../components/DataTable.jsx";
import SearchBar from "../../components/SearchBar.jsx";
import Pagination from "../../components/Pagination.jsx";
import FormModal from "../../components/FormModal.jsx";
import ConfirmModal from "../../components/ConfirmModal.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { STATUT_MATERIEL, toOptions } from "../../utils/format.js";

export default function AdminEquipments() {
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // {} = création, objet = modification
  const [toDelete, setToDelete] = useState(null);
  const [actionError, setActionError] = useState("");
  const { rows, page, pages, setPage, onSearch, error, loading, reload } = useList("/equipments");

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => setCategories([]));
  }, []);

  const fields = [
    { name: "nom", label: "Nom", required: true },
    { name: "categorie", label: "Catégorie", type: "select", required: true,
      options: categories.map((c) => ({ value: c._id, label: c.nom })) },
    { name: "marque", label: "Marque", required: true },
    { name: "modele", label: "Modèle", required: true },
    { name: "annee", label: "Année", type: "number", required: true },
    { name: "statut", label: "Statut", type: "select", required: true, options: toOptions(STATUT_MATERIEL) },
    { name: "description", label: "Description", type: "textarea" },
  ];

  // L'API renvoie la catégorie remplie ({ _id, nom }) : le formulaire attend juste l'id
  const openEdit = (e) => setEditing({ ...e, categorie: e.categorie?._id || "" });

  const save = async (values) => {
    const body = {
      nom: values.nom,
      categorie: values.categorie,
      marque: values.marque,
      modele: values.modele,
      annee: Number(values.annee),
      statut: values.statut,
      description: values.description || "",
    };
    if (editing._id) await api.put(`/equipments/${editing._id}`, body);
    else await api.post("/equipments", body);
    setEditing(null);
    reload();
  };

  const remove = async () => {
    setActionError("");
    try {
      await api.delete(`/equipments/${toDelete._id}`);
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setToDelete(null);
    }
  };

  const columns = [
    { key: "nom", label: "Nom", render: (e) => <Link to={`/materiel/${e._id}`}>{e.nom}</Link> },
    { key: "categorie", label: "Catégorie", render: (e) => e.categorie?.nom || "—" },
    { key: "marque", label: "Marque / modèle", render: (e) => `${e.marque} ${e.modele}` },
    { key: "annee", label: "Année" },
    { key: "statut", label: "Statut", render: (e) => <StatusBadge value={e.statut} labels={STATUT_MATERIEL} /> },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h2>Matériel</h2>
        <button className="btn" onClick={() => setEditing({ statut: "disponible" })}>Ajouter un matériel</button>
      </div>

      <div className="toolbar">
        <SearchBar onChange={onSearch} placeholder="Rechercher un matériel..." />
      </div>
      {(error || actionError) && <p className="error">{error || actionError}</p>}
      {loading && <p className="loading">Chargement...</p>}

      <DataTable
        columns={columns}
        rows={rows}
        emptyText="Aucun matériel."
        actions={(e) => (
          <>
            <button className="btn btn-outline btn-sm" onClick={() => openEdit(e)}>Modifier</button>
            <button className="btn btn-danger btn-sm" onClick={() => setToDelete(e)}>Supprimer</button>
          </>
        )}
      />
      <Pagination page={page} pages={pages} onChange={setPage} />

      <FormModal
        open={!!editing}
        title={editing?._id ? "Modifier le matériel" : "Nouveau matériel"}
        fields={fields}
        initialValues={editing || {}}
        onSubmit={save}
        onClose={() => setEditing(null)}
      />
      <ConfirmModal
        open={!!toDelete}
        title="Supprimer le matériel"
        message={toDelete && `Supprimer « ${toDelete.nom} » ? Cette action est définitive.`}
        confirmLabel="Supprimer"
        danger
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
