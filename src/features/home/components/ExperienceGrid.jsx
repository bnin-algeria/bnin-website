import { Button } from '../ui'
import { ExperienceCard } from './ExperienceCard'

/**
 * Grid with loading, error and empty states.
 * `status` comes from your existing data loading: 'loading' | 'error' | 'ready'.
 */
export function ExperienceGrid({ status = 'ready', experiences, labels, locale, onBook, onRetry, skeletonCount = 6 }) {
  if (status === 'loading') {
    return (
      <div className="bn-grid" aria-busy="true">
        <span className="bn-sr-only" role="status">
          {labels.loading}
        </span>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <div key={index} className="bn-card bn-card--skeleton" aria-hidden="true">
            <div className="bn-card__media" />
            <div className="bn-card__body">
              <span className="bn-skel bn-skel--sm" />
              <span className="bn-skel bn-skel--lg" />
              <span className="bn-skel" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="bn-state" role="alert">
        <p>{labels.error}</p>
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            {labels.retry}
          </Button>
        ) : null}
      </div>
    )
  }

  if (!experiences.length) {
    return <p className="bn-state">{labels.empty}</p>
  }

  return (
    <div className="bn-grid">
      {experiences.map((experience) => (
        <ExperienceCard key={experience.id} experience={experience} labels={labels} locale={locale} onBook={onBook} />
      ))}
    </div>
  )
}