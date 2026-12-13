import { useMemo, useState } from 'react'
import HomePage from './HomePage'
import { filterExperienceCards } from './filterExperienceCards'
import {
  buildDefaultRegionOptions,
  buildDefaultTypeOptions,
  buildGuestOptions,
  directionFor,
  getHomeLabels,
  localeFor,
} from './labels'

/**
 * Application-logic layer for the homepage.
 *
 * Owns the search/filter state and filtering. Everything else comes from
 * your app: it does not import Supabase, auth, bookings or your language
 * context.
 *
 * Props from your app:
 * - experiences        ExperienceCardData[] mapped from the records you already load
 * - status             'loading' | 'error' | 'ready'
 * - onRetry            reloads your data
 * - language           current code from your existing language context ('en' | 'fr' | 'ar')
 * - languages          [{ code, label }] for the picker
 * - onLanguageChange   your existing language setter
 * - onNavigate         (destination) => void, for your state-based navigation
 * - hiddenDestinations destinations your app does not have, e.g. ['about']
 * - onBook             (experience) => void, starts your existing booking flow
 * - accountSlot        your signed-in user menu (replaces the login buttons)
 * - regionOptions / typeOptions   optional overrides of the default options
 * - filterOnClient     false if you filter in your own query instead
 * - onFiltersChange    optional, notified with the full filters object
 * - onSearch           optional, called with filters when the search is submitted
 * - showHeader / showFooter       false to keep your existing layout
 */
export default function HomePageContainer({
  experiences = [],
  status = 'ready',
  onRetry,
  language = 'en',
  languages,
  onLanguageChange,
  onNavigate,
  hiddenDestinations,
  onBook,
  accountSlot,
  regionOptions: regionOptionsProp,
  typeOptions: typeOptionsProp,
  filterOnClient = true,
  onFiltersChange: notifyFiltersChange,
  onSearch,
  showHeader,
  showFooter,
}) {
  const labels = getHomeLabels(language)

  const regionOptions = useMemo(
    () => regionOptionsProp ?? buildDefaultRegionOptions(labels),
    [regionOptionsProp, labels],
  )
  const typeOptions = useMemo(() => typeOptionsProp ?? buildDefaultTypeOptions(labels), [typeOptionsProp, labels])
  const guestOptions = useMemo(() => buildGuestOptions(labels), [labels])

  const [filters, setFilters] = useState(() => ({
    region: regionOptions.find((option) => !option.disabled)?.value ?? '',
    type: 'all',
    guests: '2',
  }))

  const handleFiltersChange = (partial) => {
    const next = { ...filters, ...partial }
    setFilters(next)
    notifyFiltersChange?.(next)
  }

  const visibleExperiences = useMemo(
    () => (filterOnClient ? filterExperienceCards(experiences, filters) : experiences),
    [experiences, filters, filterOnClient],
  )

  return (
    <HomePage
      labels={labels}
      locale={localeFor(language)}
      lang={language}
      dir={directionFor(language)}
      onNavigate={onNavigate}
      hiddenDestinations={hiddenDestinations}
      languages={languages}
      currentLanguage={language}
      onLanguageChange={onLanguageChange}
      accountSlot={accountSlot}
      showHeader={showHeader}
      showFooter={showFooter}
      filters={filters}
      onFiltersChange={handleFiltersChange}
      onSearch={onSearch}
      regionOptions={regionOptions}
      typeOptions={typeOptions}
      guestOptions={guestOptions}
      experiences={visibleExperiences}
      status={status}
      onRetry={onRetry}
      onBook={onBook}
    />
  )
}