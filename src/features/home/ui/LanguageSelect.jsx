import { Icon } from './Icon'

/**
 * Presentational language picker. It does not change the language itself:
 * pass your existing i18n state as `value` and its setter as `onChange`.
 *
 * @param {{
 *   id: string,
 *   label: string,
 *   languages?: Array<{ code: string, label: string }>,
 *   value?: string,
 *   onChange?: (code: string) => void,
 *   block?: boolean
 * }} props
 */
export function LanguageSelect({ id, label, languages, value, onChange, block = false }) {
  if (!languages?.length) return null

  return (
    <div className={block ? 'bn-lang bn-lang--block' : 'bn-lang'}>
      <Icon name="globe" className="bn-lang__globe" />
      <label htmlFor={id} className="bn-sr-only">
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange?.(event.target.value)}>
        {languages.map((language) => (
          <option key={language.code} value={language.code}>
            {language.label}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={12} strokeWidth={2.6} className="bn-lang__chev" />
    </div>
  )
}