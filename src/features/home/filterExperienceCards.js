/**
 * Client-side filtering over already-mapped cards.
 * If you prefer to filter in your Supabase query instead, skip this and
 * pass the query result straight to the page.
 *
 * Cards without a value for a filtered field are kept, so missing data
 * never hides an experience.
 *
 * @param {import('./types').ExperienceCardData[]} cards
 * @param {import('./types').HomeFilters} filters
 */
export function filterExperienceCards(cards, { region, type, guests }) {
  const guestCount = Number(guests) || 0

  return cards.filter((card) => {
    const matchesType = !type || type === 'all' || card.typeValue == null || card.typeValue === type
    const matchesRegion = !region || card.regionValue == null || card.regionValue === region
    const matchesGuests = !guestCount || card.maxGuests == null || card.maxGuests >= guestCount
    return matchesType && matchesRegion && matchesGuests
  })
}