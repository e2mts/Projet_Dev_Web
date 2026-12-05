import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../services/api.js";

// Hook générique : charge une liste paginée et recherchable depuis l'API.
// L'API renvoie { data, total, page, pages }.
// extraParams : filtres supplémentaires (ex. { statut: "disponible" })
export default function useList(url, extraParams = {}) {
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const paramsKey = JSON.stringify(extraParams);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(url, { params: { page, search, ...extraParams } });
      setRows(data.data);
      setPages(data.pages || 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [url, page, search, paramsKey]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  const onSearch = (v) => { setPage(1); setSearch(v); };

  return { rows, page, pages, setPage, onSearch, error, loading, reload: load };
}