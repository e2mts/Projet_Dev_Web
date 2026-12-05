import { useState } from "react";

export default function FormBuilder({ fields, initialValues = {}, onSubmit, submitLabel = "Enregistrer", onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      {fields.map((f) => (
        <div className="field" key={f.name}>
          <label>{f.label}</label>
          {f.type === "select" ? (
            <select name={f.name} value={values[f.name] ?? ""} onChange={change} required={f.required}>
              <option value="">-- Choisir --</option>
              {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ) : f.type === "textarea" ? (
            <textarea name={f.name} value={values[f.name] ?? ""} onChange={change} required={f.required} rows={3} />
          ) : (
            <input
              name={f.name}
              type={f.type || "text"}
              value={values[f.name] ?? ""}
              onChange={change}
              required={f.required}
            />
          )}
        </div>
      ))}
      {error && <p className="error">{error}</p>}
      <div className="actions">
        {onCancel && <button type="button" className="btn btn-outline" onClick={onCancel}>Annuler</button>}
        <button className="btn" type="submit" disabled={loading}>{submitLabel}</button>
      </div>
    </form>
  );
}
