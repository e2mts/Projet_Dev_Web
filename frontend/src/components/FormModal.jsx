import FormBuilder from "./FormBuilder.jsx";

// Formulaire générique affiché dans une modale (création / modification)
export default function FormModal({ open, title, fields, initialValues, onSubmit, onClose, submitLabel }) {
  if (!open) return null;
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <FormBuilder
          fields={fields}
          initialValues={initialValues}
          onSubmit={onSubmit}
          onCancel={onClose}
          submitLabel={submitLabel}
        />
      </div>
    </div>
  );
}
