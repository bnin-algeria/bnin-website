import { Icon } from './Icon'

/**
 * Labelled native <select>. Native selects keep keyboard, screen reader
 * and mobile picker behaviour, and follow RTL automatically.
 *
 * @param {{
 *   id: string,
 *   label: string,
 *   value: string,
 *   onChange: (value: string) => void,
 *   options: Array<{ value: string, label: string, disabled?: boolean }>
 * }} props
 */
export function SelectField({ id, label, value, onChange, options }) {
  return (
    <div className="bn-field">
      <label htmlFor={id} className="bn-field__label">
        {label}
      </label>
      <select
        id={id}
        className="bn-field__select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={14} strokeWidth={2.4} className="bn-field__chev" />
    </div>
  )
}