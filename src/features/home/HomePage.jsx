import { ExperienceFilters } from './components/ExperienceFilters'
import { ExperienceGrid } from './components/ExperienceGrid'
import { HeroSearch } from './components/HeroSearch'
import { HostInvite } from './components/HostInvite'
import { HowItWorks } from './components/HowItWorks'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { HOME_SECTIONS, scrollToSection } from './navigation'
import './home.css'

/**
 * Bnin homepage - presentation only.
 *
 * Renders what it is given and reports user actions through callbacks.
 * It does not fetch data, use Supabase, check auth, change the language
 * or navigate. See HomePageContainer.jsx for the wiring.
 *
 * Navigation: `onNavigate(destination)` receives one of HOME_DESTINATIONS
 * ('home', 'touristLogin', 'hostLogin', 'hostSignup', 'about', 'help', 'terms').
 */
export default function HomePage({
  labels,
  locale,
  lang,
  dir,
  onNavigate,
  hiddenDestinations,

  languages,
  currentLanguage,
  onLanguageChange,
  accountSlot,
  showHeader = true,
  showFooter = true,

  filters,
  onFiltersChange,
  onSearch,
  regionOptions,
  typeOptions,
  guestOptions,

  experiences = [],
  status = 'ready',
  onRetry,
  onBook,
}) {
  const experiencesId = HOME_SECTIONS.EXPERIENCES

  const handleSearch = () => {
    onSearch?.(filters)
    scrollToSection(experiencesId)
  }

  return (
    <div className="bn-home" lang={lang} dir={dir}>
      {showHeader ? (
        <SiteHeader
          labels={labels}
          onNavigate={onNavigate}
          languages={languages}
          currentLanguage={currentLanguage}
          onLanguageChange={onLanguageChange}
          accountSlot={accountSlot}
        />
      ) : null}

      <main>
        <HeroSearch
          labels={labels}
          filters={filters}
          onFiltersChange={onFiltersChange}
          onSearch={handleSearch}
          regionOptions={regionOptions}
          typeOptions={typeOptions}
          guestOptions={guestOptions}
        />

        <section
          id={experiencesId}
          className="bn-section bn-section--experiences"
          aria-labelledby={`${experiencesId}-title`}
        >
          <div className="bn-wrap">
            <div className="bn-section__head">
              <h2 id={`${experiencesId}-title`}>{labels.experiencesTitle}</h2>
              <p>{labels.experiencesSubtitle}</p>
            </div>
            <ExperienceFilters
              labels={labels}
              options={typeOptions}
              activeValue={filters.type}
              onChange={(type) => onFiltersChange({ type })}
              resultCount={experiences.length}
              showCount={status === 'ready'}
            />
            <ExperienceGrid
              status={status}
              experiences={experiences}
              labels={labels}
              locale={locale}
              onBook={onBook}
              onRetry={onRetry}
            />
          </div>
        </section>

        <HowItWorks labels={labels} />
        <HostInvite labels={labels} onNavigate={onNavigate} />
      </main>

      {showFooter ? (
        <SiteFooter labels={labels} onNavigate={onNavigate} hiddenDestinations={hiddenDestinations} />
      ) : null}
    </div>
  )
}