import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import useList from "../components/useList.js";
import SearchBar from "../components/SearchBar.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import ProductImage from "../components/ProductImage.jsx";
import { STATUT_MATERIEL, toOptions } from "../utils/format.js";

export default function Catalogue() {
  const [categories, setCategories] = useState([]);
  const [categorie, setCategorie] = useState("");
  const [statut, setStatut] = useState("");

  const params = { limit: 12 };
  if (categorie) params.categorie = categorie;
  if (statut) params.statut = statut;
  const { rows, page, pages, setPage, onSearch, error, loading } = useList("/equipments", params);

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => setCategories([]));
  }, []);

  const changeFilter = (setter) => (e) => {
    setPage(1);
    setter(e.target.value);
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>Catalogue</h2>
        <span className="muted">Choisissez un matériel pour le réserver</span>
      </div>

      <div className="toolbar">
        <SearchBar onChange={onSearch} placeholder="Rechercher un nom, une marque, un modèle..." />
        <div className="filters">
          <select value={categorie} onChange={changeFilter(setCategorie)}>
            <option value="">Toutes les catégories</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.nom}</option>)}
          </select>
          <select value={statut} onChange={changeFilter(setStatut)}>
            <option value="">Tous les statuts</option>
            {toOptions(STATUT_MATERIEL).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="loading">Chargement...</p>}
      {!loading && rows.length === 0 && !error && <p className="muted">Aucun matériel ne correspond à votre recherche.</p>}

      <div className="grid">
        {rows.map((e) => (
          <Link key={e._id} to={`/materiel/${e._id}`} className="card equip-card">
            <ProductImage equipment={e} />
            <div className="top">
              <span className="tag">{e.categorie?.nom || "Sans catégorie"}</span>
              <StatusBadge value={e.statut} labels={STATUT_MATERIEL} />
            </div>
            <h3>{e.nom}</h3>
            <span className="meta">{e.marque} · {e.modele} · {e.annee}</span>
          </Link>
        ))}
      </div>

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}
