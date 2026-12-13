/**
 * Destinations the homepage can ask your app to show.
 * The page never navigates on its own: it calls onNavigate(destination)
 * and your existing state-based navigation decides what to render.
 */
export const HOME_DESTINATIONS = Object.freeze({
  HOME: 'home',
  TOURIST_LOGIN: 'touristLogin',
  HOST_LOGIN: 'hostLogin',
  HOST_SIGNUP: 'hostSignup',
  ABOUT: 'about',
  HELP: 'help',
  TERMS: 'terms',
})

/** In-page section ids used by the header and footer links. */
export const HOME_SECTIONS = Object.freeze({
  EXPERIENCES: 'experiences',
  HOW_IT_WORKS: 'how',
  HOSTS: 'hosts',
})

/**
 * Scrolls to a section on the homepage without changing the URL, so it
 * cannot interfere with your app's own navigation state.
 */
export function scrollToSection(sectionId) {
  const element = typeof document !== 'undefined' ? document.getElementById(sectionId) : null
  if (!element) return
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
}

/** Click handler for <a href="#id"> links that scrolls instead of changing the hash. */
export function handleSectionLinkClick(event, sectionId, after) {
  event.preventDefault()
  scrollToSection(sectionId)
  after?.()
}