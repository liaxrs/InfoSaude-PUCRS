export default function Field({ label, error, hint, children }) {
  return (
    <label className={`field${error ? " has-error" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <small className="hint">{hint}</small>}
      {error && <em className="error">{error}</em>}
    </label>
  );
}
