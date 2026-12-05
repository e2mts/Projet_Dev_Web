export default function ConfirmModal({ open, title = "Confirmation", message, confirmLabel = "Confirmer", danger = false, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="modal-bg" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="actions">
          <button className="btn btn-outline" onClick={onCancel}>Annuler</button>
          <button className={`btn ${danger ? "btn-danger" : ""}`} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
