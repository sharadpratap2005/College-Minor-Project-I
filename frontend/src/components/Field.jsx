export function Field({ label, hint, wide, children }) {
  return (
    <label className={`field ${wide ? "field-wide" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function TextField({ label, value, onChange, hint, wide, ...rest }) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <input className="input" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  );
}

export function TextArea({ label, value, onChange, hint, wide = true, rows = 4, ...rest }) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <textarea className="input textarea" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  );
}
