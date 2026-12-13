/**
 * Type filter chips plus a live result count. Uses the same options as the
 * hero "Experience type" select so both always stay in sync.
 */
export function ExperienceFilters({ labels, options, activeValue, onChange, resultCount, showCount = true }) {
  return (
    <div className="bn-toolbar">
      <div className="bn-chips" role="group" aria-label={labels.filtersAria}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className="bn-chip"
            aria-pressed={option.value === activeValue}
            onClick={() => onChange(option.value)}
          >
            {option.chipLabel ?? option.label}
          </button>
        ))}
      </div>
      {showCount ? (
        <p className="bn-count" aria-live="polite">
          {labels.resultsCount(resultCount)}
        </p>
      ) : null}
    </div>
  )
}