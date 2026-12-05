import './FormField.scss';

export function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  multiline = false,
  rightElement = null,
}) {
  return (
    <div className="form-field">
      {label ? <label>{label}</label> : null}
      <div>
        {multiline ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
        )}
        {rightElement}
      </div>
    </div>
  );
}
