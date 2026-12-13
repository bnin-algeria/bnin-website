import { useEffect, useId, useState } from 'react'
import { Button, Icon, LanguageSelect } from '../ui'
import { HOME_DESTINATIONS, HOME_SECTIONS, handleSectionLinkClick } from '../navigation'

/**
 * Header with section navigation, language picker and the two separate
 * logins. Login buttons call onNavigate(); pass `accountSlot` to show your
 * existing signed-in user menu instead. This component does not know about auth.
 */
export function SiteHeader({ labels, onNavigate, languages, currentLanguage, onLanguageChange, accountSlot }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const navItems = [
  { id: HOME_SECTIONS.EXPERIENCES, label: labels.navExperiences },
  { id: HOME_SECTIONS.HOW_IT_WORKS, label: labels.navHowItWorks },
]

  const go = (destination) => {
    closeMenu()
    onNavigate?.(destination)
  }

  const authActions = accountSlot ?? (
    <>
      <Button variant="secondary" onClick={() => go(HOME_DESTINATIONS.HOST_LOGIN)}>
        {labels.hostLogin}
      </Button>
      <Button variant="primary" onClick={() => go(HOME_DESTINATIONS.TOURIST_LOGIN)}>
        {labels.touristLogin}
      </Button>
    </>
  )

  const renderNavLinks = (afterClick) =>
    navItems.map((item) => (
      <a key={item.id} href={`#${item.id}`} onClick={(event) => handleSectionLinkClick(event, item.id, afterClick)}>
        {item.label}
      </a>
    ))
     const becomeHostButton = (
    <Button
      variant="secondary"
      onClick={() => go(HOME_DESTINATIONS.HOST_SIGNUP)}
    >
      {labels.navBecomeHost}
    </Button>
  )

  return (
    <header className="bn-header">
      <div className="bn-wrap bn-header__bar">
        <button
  type="button"
  className="bn-logo"
  onClick={() => go(HOME_DESTINATIONS.HOME)}
  aria-label="Bnin - الصفحة الرئيسية"
>
  <img src="/bnin-logo.png" alt="Bnin" />
</button>

        <nav className="bn-header__nav" aria-label={labels.mainNav}>
  {renderNavLinks()}
  {becomeHostButton}
</nav>

        <div className="bn-header__actions">
          <LanguageSelect
            id={`${menuId}-lang`}
            label={labels.language}
            languages={languages}
            value={currentLanguage}
            onChange={onLanguageChange}
          />
          {authActions}
        </div>

        <button
          type="button"
          className="bn-header__menu-btn"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={menuOpen ? labels.closeMenu : labels.openMenu}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
        </button>
      </div>

      <div id={menuId} className="bn-mobile-menu" hidden={!menuOpen}>
        <nav aria-label={labels.mainNav}>{renderNavLinks(closeMenu)}</nav>
        <LanguageSelect
          id={`${menuId}-lang-mobile`}
          label={labels.language}
          languages={languages}
          value={currentLanguage}
          onChange={onLanguageChange}
          block
        />
        <div className="bn-mobile-menu__auth">
  {becomeHostButton}
  {authActions}
</div>
      </div>
    </header>
  )
}