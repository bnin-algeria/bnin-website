import { ExperienceFilters } from './components/ExperienceFilters'
import { ExperienceGrid } from './components/ExperienceGrid'
import { HeroSearch } from './components/HeroSearch'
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

                <section className="bn-section bn-section--story" aria-labelledby="bn-story-title">
          <div className="bn-wrap">
            <div className="bn-section__head">
              <h2 id="bn-story-title">{labels.storyTitle}</h2>
              <p>{labels.storySubtitle}</p>
            </div>

            <div className="bn-story-grid">
              <article className="bn-story-card">
                <span className="bn-story-number">01</span>
                <h3>{labels.storyDishTitle}</h3>
                <p>{labels.storyDishText}</p>
              </article>

              <article className="bn-story-card">
                <span className="bn-story-number">02</span>
                <h3>{labels.storyHospitalityTitle}</h3>
                <p>{labels.storyHospitalityText}</p>
              </article>

              <article className="bn-story-card">
                <span className="bn-story-number">03</span>
                <h3>{labels.storyExperienceTitle}</h3>
                <p>{labels.storyExperienceText}</p>
              </article>
            </div>
          </div>
        </section>

        <HowItWorks labels={labels} />

      </main>

      {showFooter ? (
        <SiteFooter labels={labels} onNavigate={onNavigate} hiddenDestinations={hiddenDestinations} />
      ) : null}
    </div>
  )
}