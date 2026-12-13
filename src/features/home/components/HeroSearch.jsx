import { useId } from 'react'
import { Button, Icon, SelectField } from '../ui'

/**
 * Controlled hero search. It holds no state: read `filters`, report changes
 * through `onFiltersChange(partial)` and submissions through `onSearch()`.
 */
export function HeroSearch({
  labels,
  filters,
  onFiltersChange,
  onSearch,
  regionOptions,
  typeOptions,
  guestOptions,
}) {
  const id = useId()

  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch?.()
  }

  return (
    <section className="bn-hero" aria-labelledby={`${id}-title`}>
      <div className="bn-wrap">
        <p className="bn-hero__launch">
          <Icon name="pin" />
          <span>{labels.heroLaunch}</span>
        </p>
        <h1 id={`${id}-title`} className="bn-hero__title">
          {labels.heroTitle}
        </h1>
        <p className="bn-hero__lead">{labels.heroLead}</p>

        <form className="bn-search" role="search" aria-label={labels.searchAria} onSubmit={handleSubmit}>
          <SelectField
            id={`${id}-region`}
            label={labels.searchRegion}
            value={filters.region}
            onChange={(region) => onFiltersChange({ region })}
            options={regionOptions}
          />
          <SelectField
            id={`${id}-type`}
            label={labels.searchType}
            value={filters.type}
            onChange={(type) => onFiltersChange({ type })}
            options={typeOptions}
          />
          <SelectField
            id={`${id}-guests`}
            label={labels.searchGuests}
            value={filters.guests}
            onChange={(guests) => onFiltersChange({ guests })}
            options={guestOptions}
          />
          <Button type="submit" variant="primary" className="bn-search__submit">
            <Icon name="search" size={18} strokeWidth={2.2} />
            <span>{labels.searchSubmit}</span>
          </Button>
        </form>
      </div>
    </section>
  )
}