import { Button, Icon } from '../ui'
import { formatAmount, formatDurationHours, formatNumber } from '../format'

/**
 * One bookable experience. Renders only the fields it receives.
 * The Book button calls `onBook(experience)`, which you connect to your
 * existing booking flow. Without `onBook`, no Book button is shown.
 *
 * @param {{
 *   experience: import('../types').ExperienceCardData,
 *   labels: object,
 *   locale: string,
 *   onBook?: (experience: import('../types').ExperienceCardData) => void
 * }} props
 */
export function ExperienceCard({ experience, labels, locale, onBook }) {
  const {
    title,
    hostLabel,
    imageUrl,
    imageAlt = '',
    typeLabel,
    typeTone = 'neutral',
    durationMinutes,
    maxGuests,
    price,
    priceLabel,
    rating,
    reviewCount,
  } = experience

  const priceText = priceLabel ?? (price != null ? `${formatAmount(price, locale)} ${labels.currency}` : null)
  const hasRating = typeof rating === 'number' && Number(reviewCount) > 0

  return (
    <article className="bn-card">
      <div className="bn-card__media">
        {imageUrl ? <img src={imageUrl} alt={imageAlt} loading="lazy" decoding="async" /> : null}
      </div>

      <div className="bn-card__body">
        {typeLabel ? <span className={`bn-type bn-type--${typeTone}`}>{typeLabel}</span> : null}
        <h3 className="bn-card__title">{title}</h3>
        {hostLabel ? <p className="bn-card__host">{hostLabel}</p> : null}

        <div className="bn-card__meta">
          {durationMinutes ? (
            <span>
              <Icon name="clock" size={15} />
              {labels.durationHours(formatDurationHours(durationMinutes, locale))}
            </span>
          ) : null}
          {maxGuests ? (
            <span>
              <Icon name="people" size={15} />
              {labels.upToGuests(formatNumber(maxGuests, locale))}
            </span>
          ) : null}
          {hasRating ? (
            <span className="bn-card__rating" aria-label={labels.ratingAria(rating, reviewCount)}>
              <Icon name="star" size={14} />
              <span aria-hidden="true">
                {`${formatNumber(rating, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} (${formatNumber(reviewCount, locale)})`}
              </span>
            </span>
          ) : null}
        </div>

        {priceText || onBook ? (
          <div className="bn-card__foot">
            {priceText ? (
              <p className="bn-card__price">
                <strong>{priceText}</strong> <span>{labels.perPerson}</span>
              </p>
            ) : (
              <span />
            )}
            {onBook ? (
              <Button variant="primary" onClick={() => onBook(experience)} aria-label={labels.bookAria(title)}>
                {labels.book}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  )
}