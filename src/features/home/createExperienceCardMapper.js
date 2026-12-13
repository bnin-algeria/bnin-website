/**
 * Builds a function that turns one of your existing records into the card
 * view model.
 */
export function createExperienceCardMapper(accessors) {
  const entries = Object.entries(accessors).filter(
    ([, accessor]) => typeof accessor === 'function'
  )

  return (record, labels) => {
    const card = {}

    for (const [field, accessor] of entries) {
      const value = accessor(record, labels)

      if (value !== undefined && value !== null && value !== '') {
        card[field] = value
      }
    }

    if (card.id == null || !card.title) {
      console.warn('[bnin/home] Experience card is missing "id" or "title".', record)
    }

    return card
  }
}

/** Colours for the experience types used by Bnin. */
const TONE_BY_TYPE = {
  home: 'green',
  workshop: 'burgundy',
  tasting: 'neutral',
}

export function typeToneFor(typeValue) {
  return TONE_BY_TYPE[typeValue] ?? 'neutral'
}

/** Translated card label for each experience type. */
export function typeLabelFor(typeValue, labels) {
  const map = {
    home: labels.typeHome,
    workshop: labels.typeWorkshop,
    tasting: labels.typeTasting,
  }

  return map[typeValue]
}