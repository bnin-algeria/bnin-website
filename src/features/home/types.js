/**
 * View model for one experience card.
 *
 * This is a presentation shape only, not a database schema. Build it from
 * your existing Supabase records with createExperienceCardMapper.js, using
 * your own field names. Every field except `id` and `title` is
 * optional: anything you leave out is simply not rendered.
 *
 * @typedef {Object} ExperienceCardData
 * @property {string|number} id
 * @property {string} title
 * @property {string} [hostLabel]       e.g. "Hosted by the Benali family · Sidi Djillali"
 * @property {string} [imageUrl]        public or signed URL from your storage
 * @property {string} [imageAlt]        describe the food or activity in the photo
 * @property {string} [typeValue]       must match a `value` in typeOptions (used by filters)
 * @property {string} [typeLabel]       translated label shown on the card
 * @property {'green'|'burgundy'|'neutral'} [typeTone]
 * @property {string} [regionValue]     must match a `value` in regionOptions (used by filters)
 * @property {number} [durationMinutes]
 * @property {number} [maxGuests]
 * @property {number} [price]           amount per person
 * @property {string} [priceLabel]      pre-formatted price; overrides `price`
 * @property {number} [rating]          only pass real values from your review system
 * @property {number} [reviewCount]
 * @property {unknown} [source]         optional: your original record, handy inside onBook
 */

/**
 * @typedef {Object} HomeFilters
 * @property {string} region
 * @property {string} type     'all' or a typeOptions value
 * @property {string} guests   numeric string
 */

/**
 * @typedef {'loading'|'error'|'ready'} LoadStatus
 */

export {}