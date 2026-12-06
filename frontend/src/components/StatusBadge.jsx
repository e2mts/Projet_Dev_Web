// Badge coloré pour un statut (matériel, réservation ou rôle)
export default function StatusBadge({ value, labels = {} }) {
  if (!value) return null;
  return <span className={`badge ${value}`}>{labels[value] || value}</span>;
}
