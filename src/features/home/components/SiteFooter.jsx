import { HOME_DESTINATIONS, HOME_SECTIONS, handleSectionLinkClick } from '../navigation'

/**
 * Footer. Section links scroll on the page; other links call onNavigate().
 * Hide destinations your app does not have with `hiddenDestinations`,
 * e.g. ['about', 'terms'].
 */
export function SiteFooter({ labels, onNavigate, hiddenDestinations = [] }) {
  const columns = [
    {
      title: labels.footerExplore,
      items: [
        { section: HOME_SECTIONS.EXPERIENCES, label: labels.navExperiences },
        { section: HOME_SECTIONS.HOW_IT_WORKS, label: labels.navHowItWorks },
        { destination: HOME_DESTINATIONS.TOURIST_LOGIN, label: labels.touristLogin },
      ],
    },
    {
      title: labels.footerHosts,
      items: [
        { destination: HOME_DESTINATIONS.HOST_SIGNUP, label: labels.navBecomeHost },
        { destination: HOME_DESTINATIONS.HOST_LOGIN, label: labels.hostLogin },
      ],
    },
    {
      title: labels.footerCompany,
      items: [
        { destination: HOME_DESTINATIONS.ABOUT, label: labels.footerAbout },
        { destination: HOME_DESTINATIONS.HELP, label: labels.footerHelp },
        { destination: HOME_DESTINATIONS.TERMS, label: labels.footerTerms },
      ],
    },
  ]
    .map((column) => ({
      ...column,
      items: column.items.filter((item) => !item.destination || !hiddenDestinations.includes(item.destination)),
    }))
    .filter((column) => column.items.length > 0)

  return (
    <footer className="bn-footer">
      <div className="bn-wrap">
        <div className="bn-footer__grid">
          <div className="bn-footer__brand">
            <button
  type="button"
  className="bn-logo bn-footer__logo"
  onClick={() => onNavigate?.(HOME_DESTINATIONS.HOME)}
  aria-label="Bnin - الصفحة الرئيسية"
>
  <img src="/bnin-logo.png" alt="Bnin" />
</button>
            <p>{labels.footerTagline}</p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="bn-footer__title">{column.title}</h2>
              <ul>
                {column.items.map((item) => (
                  <li key={item.label}>
                    {item.section ? (
                      <a href={`#${item.section}`} onClick={(event) => handleSectionLinkClick(event, item.section)}>
                        {item.label}
                      </a>
                    ) : (
                      <button type="button" className="bn-link" onClick={() => onNavigate?.(item.destination)}>
                        {item.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="bn-footer__bottom">{labels.footerCopyright(new Date().getFullYear())}</p>
      </div>
    </footer>
  )
}