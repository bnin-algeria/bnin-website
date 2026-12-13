import { Button } from '../ui'
import { HOME_DESTINATIONS, HOME_SECTIONS } from '../navigation'

export function HostInvite({ labels, onNavigate }) {
  const sectionId = HOME_SECTIONS.HOSTS
  const hostTypes = [
    { title: labels.hostFamiliesTitle, text: labels.hostFamiliesText },
    { title: labels.hostCooksTitle, text: labels.hostCooksText },
    { title: labels.hostRestaurantsTitle, text: labels.hostRestaurantsText },
  ]

  return (
    <section className="bn-section" id={sectionId} aria-labelledby={`${sectionId}-title`}>
      <div className="bn-wrap">
        <div className="bn-host">
          <div>
            <h2 id={`${sectionId}-title`}>{labels.hostTitle}</h2>
            <p className="bn-host__text">{labels.hostText}</p>
            <div className="bn-host__actions">
              <Button variant="ivory" size="lg" onClick={() => onNavigate?.(HOME_DESTINATIONS.HOST_SIGNUP)}>
                {labels.hostCta}
              </Button>
              <Button variant="ghost" size="lg" onClick={() => onNavigate?.(HOME_DESTINATIONS.HOST_LOGIN)}>
                {labels.hostLogin}
              </Button>
            </div>
          </div>
          <ul className="bn-host__list">
            {hostTypes.map((type) => (
              <li key={type.title}>
                <h3>{type.title}</h3>
                <p>{type.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}