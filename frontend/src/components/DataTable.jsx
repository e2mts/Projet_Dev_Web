// Tableau générique.
// columns : [{ key: "nom", label: "Nom", render?: (ligne) => JSX }]
// actions : (ligne) => JSX  (boutons de la dernière colonne, optionnel)
export default function DataTable({ columns, rows, actions, emptyText = "Aucun résultat" }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => <th key={c.key}>{c.label}</th>)}
            {actions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length + (actions ? 1 : 0)}>{emptyText}</td></tr>
          )}
          {rows.map((row) => (
            <tr key={row._id}>
              {columns.map((c) => (
                <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
              ))}
              {actions && <td><div className="actions">{actions(row)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
