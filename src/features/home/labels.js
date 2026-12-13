/**
 * Homepage copy in English, French and Arabic.
 *
 * The page never reads the language on its own: you pass `labels` in.
 * Use getHomeLabels(language) with your current i18n language, or build the
 * same object from your existing translation files (e.g. i18next `t()`).
 * Function values handle numbers and plurals.
 */

const en = {
  navExperiences: 'Experiences',
  navHowItWorks: 'How it works',
  navBecomeHost: 'Become a host',
  language: 'Language',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  mainNav: 'Main',
  touristLogin: 'Tourist login',
  hostLogin: 'Host login',

  heroLaunch: 'Now available in Sidi Bel Abbès',
  heroTitle: 'Book traditional Algerian food experiences with local hosts',
  heroLead: 'Homemade meals and cooking workshops hosted by families, home cooks and restaurants.',

  searchAria: 'Find an experience',
  searchRegion: 'Region',
  searchType: 'Experience type',
  searchGuests: 'Guests',
  searchSubmit: 'Explore experiences',

  regionSidiBelAbbes: 'Sidi Bel Abbès',
  regionOranSoon: 'Oran (coming soon)',
  regionTlemcenSoon: 'Tlemcen (coming soon)',

  typeAll: 'All experiences',
  typeHome: 'Home meal',
  typeWorkshop: 'Cooking workshop',
  typeTasting: 'Tasting experience',
  chipAll: 'All',
  chipHome: 'Home meals',
  chipWorkshop: 'Cooking workshops',
  chipTasting: 'Dégustations',
  filtersAria: 'Filter by experience type',

  guests: (n, isMax) => (isMax ? `${n}+ guests` : `${n} ${n === 1 ? 'guest' : 'guests'}`),

  experiencesTitle: 'Experiences in Sidi Bel Abbès',
  experiencesSubtitle: 'Prices are per person.',
  storyTitle: 'The story behind Algerian cuisine',
storySubtitle: 'Every dish carries a story, every region has its own flavour.',
storyDishTitle: 'Dishes with stories',
storyDishText: 'Discover traditional recipes and the flavours that make each Algerian region unique.',
storyHospitalityTitle: 'Hospitality from the heart',
storyHospitalityText: 'Experience the warmth of Algerian hospitality around a shared table.',
storyExperienceTitle: 'Authentic experiences',
storyExperienceText: 'Taste local specialities and discover the traditions behind their preparation.',
  resultsCount: (n) => `${n} ${n === 1 ? 'experience' : 'experiences'}`,
  loading: 'Loading experiences',
  empty: 'No experiences match this filter yet.',
  error: 'Experiences could not be loaded.',
  retry: 'Try again',

  durationHours: (h) => `${h} h`,
  upToGuests: (n) => `Up to ${n} guests`,
  currency: 'DA',
  perPerson: '/ person',
  book: 'Book',
  bookAria: (title) => `Book: ${title}`,
  ratingAria: (rating, count) => `Rated ${rating} out of 5 from ${count} reviews`,

  howTitle: 'How it works',
  step1Title: 'Choose an experience',
  step1Text: 'Compare dishes, hosts, duration and price per person.',
  step2Title: 'Book',
  step2Text: 'Select a date and the number of guests, then send your booking request.',
  step3Title: 'Enjoy',
  step3Text: 'Meet your host, cook together or sit down for the meal.',

  hostTitle: 'Host food experiences on Bnin',
  hostText: 'List your meals or workshops in Sidi Bel Abbès. You choose the menu, the dates and the price.',
  hostCta: 'Become a host',
  hostFamiliesTitle: 'Families',
  hostFamiliesText: 'Welcome guests for a home-cooked meal.',
  hostCooksTitle: 'Home cooks',
  hostCooksText: 'Teach a traditional dish in a workshop.',
  hostRestaurantsTitle: 'Restaurants',
  hostRestaurantsText: 'Offer tastings of local specialities.',

  footerTagline: 'Algerian food experiences with local hosts.',
  footerExplore: 'Explore',
  footerHosts: 'Hosts',
  footerCompany: 'Bnin',
  footerAbout: 'About',
  footerHelp: 'Help and contact',
  footerTerms: 'Terms and privacy',
  footerCopyright: (year) => `© ${year} Bnin · Sidi Bel Abbès, Algeria`,
}

const fr = {
  ...en,
  navExperiences: 'Expériences',
  navHowItWorks: 'Comment ça marche',
  navBecomeHost: 'Devenir hôte',
  language: 'Langue',
  openMenu: 'Ouvrir le menu',
  closeMenu: 'Fermer le menu',
  mainNav: 'Principal',
  touristLogin: 'Connexion voyageur',
  hostLogin: 'Connexion hôte',

  heroLaunch: 'Disponible à Sidi Bel Abbès',
  heroTitle: 'Réservez des expériences culinaires algériennes chez des hôtes locaux',
  heroLead: 'Repas faits maison et ateliers de cuisine proposés par des familles, des cuisiniers et des restaurants.',

  searchAria: 'Trouver une expérience',
  searchRegion: 'Région',
  searchType: 'Type d’expérience',
  searchGuests: 'Personnes',
  searchSubmit: 'Voir les expériences',

  regionOranSoon: 'Oran (bientôt)',
  regionTlemcenSoon: 'Tlemcen (bientôt)',

  typeAll: 'Toutes les expériences',
  typeHome: 'Repas chez l’habitant',
  typeWorkshop: 'Atelier de cuisine',
  typeTasting: 'Expérience de dégustation',
  chipAll: 'Tout',
  chipHome: 'Repas chez l’habitant',
  chipWorkshop: 'Ateliers de cuisine',
  chipTasting: 'Tastings',
  filtersAria: 'Filtrer par type d’expérience',

  guests: (n, isMax) => (isMax ? `${n} personnes et +` : `${n} ${n === 1 ? 'personne' : 'personnes'}`),

  experiencesTitle: 'Expériences à Sidi Bel Abbès',
  experiencesSubtitle: 'Prix par personne.',
  storyTitle: 'Les histoires derrière la cuisine algérienne',
storySubtitle: 'Chaque plat raconte une histoire, chaque région révèle ses saveurs.',
storyDishTitle: 'Des plats qui racontent',
storyDishText: 'Découvrez les recettes traditionnelles et les saveurs qui rendent chaque région algérienne unique.',
storyHospitalityTitle: 'Une hospitalité chaleureuse',
storyHospitalityText: 'Découvrez la générosité de l’accueil algérien autour d’une table partagée.',
storyExperienceTitle: 'Des expériences authentiques',
storyExperienceText: 'Goûtez aux spécialités locales et découvrez les traditions de leur préparation.',
  resultsCount: (n) => `${n} expérience${n > 1 ? 's' : ''}`,
  loading: 'Chargement des expériences',
  empty: 'Aucune expérience ne correspond à ce filtre pour le moment.',
  error: 'Impossible de charger les expériences.',
  retry: 'Réessayer',

  durationHours: (h) => `${h} h`,
  upToGuests: (n) => `Jusqu’à ${n} personnes`,
  perPerson: '/ personne',
  book: 'Réserver',
  bookAria: (title) => `Réserver : ${title}`,
  ratingAria: (rating, count) => `Noté ${rating} sur 5 par ${count} avis`,

  howTitle: 'Comment ça marche',
  step1Title: 'Choisissez une expérience',
  step1Text: 'Comparez les plats, les hôtes, la durée et le prix par personne.',
  step2Title: 'Réservez',
  step2Text: 'Choisissez une date et le nombre de personnes, puis envoyez votre demande.',
  step3Title: 'Profitez',
  step3Text: 'Retrouvez votre hôte, cuisinez ensemble ou passez à table.',

  hostTitle: 'Proposez vos expériences culinaires sur Bnin',
  hostText: 'Publiez vos repas ou ateliers à Sidi Bel Abbès. Vous fixez le menu, les dates et le prix.',
  hostCta: 'Devenir hôte',
  hostFamiliesTitle: 'Familles',
  hostFamiliesText: 'Accueillez des visiteurs pour un repas fait maison.',
  hostCooksTitle: 'Cuisiniers',
  hostCooksText: 'Enseignez un plat traditionnel lors d’un atelier.',
  hostRestaurantsTitle: 'Restaurants',
  hostRestaurantsText: 'Proposez des dégustations de spécialités locales.',

  footerTagline: 'Expériences culinaires algériennes avec des hôtes locaux.',
  footerExplore: 'Explorer',
  footerHosts: 'Hôtes',
  footerAbout: 'À propos',
  footerHelp: 'Aide et contact',
  footerTerms: 'Conditions et confidentialité',
  footerCopyright: (year) => `© ${year} Bnin · Sidi Bel Abbès, Algérie`,
}

const arGuests = (n) => {
  if (n === 1) return 'ضيف واحد'
  if (n === 2) return 'ضيفان'
  return n <= 10 ? `${n} ضيوف` : `${n} ضيفًا`
}

const ar = {
  ...en,
  navExperiences: 'التجارب',
  navHowItWorks: 'كيف يعمل',
  navBecomeHost: 'كن مضيفًا',
  language: 'اللغة',
  openMenu: 'فتح القائمة',
  closeMenu: 'إغلاق القائمة',
  mainNav: 'القائمة الرئيسية',
  touristLogin: 'دخول السائح',
  hostLogin: 'دخول المضيف',

  heroLaunch: 'متوفر الآن في سيدي بلعباس',
  heroTitle: 'احجز تجارب الطبخ الجزائري التقليدي مع مضيفين محليين',
  heroLead: 'وجبات منزلية وورشات طبخ تقدمها عائلات وطبّاخون ومطاعم محلية.',

  searchAria: 'ابحث عن تجربة',
  searchRegion: 'المنطقة',
  searchType: 'نوع التجربة',
  searchGuests: 'عدد الضيوف',
  searchSubmit: 'استكشف التجارب',

  regionSidiBelAbbes: 'سيدي بلعباس',
  regionOranSoon: 'وهران (قريبًا)',
  regionTlemcenSoon: 'تلمسان (قريبًا)',

  typeAll: 'كل التجارب',
  typeHome: 'وجبة منزلية',
  typeWorkshop: 'ورشة طبخ',
  typeTasting: 'تجربة تذوق',
  chipAll: 'الكل',
  chipHome: 'وجبات منزلية',
  chipWorkshop: 'ورشات طبخ',
  chipTasting: 'تذوق',
  filtersAria: 'تصفية حسب نوع التجربة',

  guests: (n, isMax) => (isMax ? `${n} ضيوف أو أكثر` : arGuests(n)),

  experiencesTitle: 'التجارب في سيدي بلعباس',
  experiencesSubtitle: 'الأسعار للشخص الواحد.',
  storyTitle: 'حكاية المطبخ الجزائري',
storySubtitle: 'كل طبق يحمل حكاية، وكل منطقة تخبئ نكهة تستحق الاكتشاف.',
storyDishTitle: 'أطباق تحمل الحكايات',
storyDishText: 'اكتشف الوصفات التقليدية والنكهات التي تميز كل منطقة من الجزائر.',
storyHospitalityTitle: 'ضيافة من القلب',
storyHospitalityText: 'عش دفء الضيافة الجزائرية وشارك الآخرين مائدة تجمعهم.',
storyExperienceTitle: 'تجارب أصيلة',
storyExperienceText: 'تذوق الأطباق المحلية واكتشف التقاليد والطرق التي تُحضّر بها.',
  resultsCount: (n) => {
    if (n === 1) return 'تجربة واحدة'
    if (n === 2) return 'تجربتان'
    return n <= 10 ? `${n} تجارب` : `${n} تجربة`
  },
  loading: 'جارٍ تحميل التجارب',
  empty: 'لا توجد تجارب مطابقة لهذا الاختيار حاليًا.',
  error: 'تعذّر تحميل التجارب.',
  retry: 'إعادة المحاولة',

  durationHours: (h) => `${h} سا`,
  upToGuests: (n) => `حتى ${n} ${Number(n) <= 10 ? 'ضيوف' : 'ضيفًا'}`,
  currency: 'دج',
  perPerson: 'للشخص',
  book: 'احجز',
  bookAria: (title) => `احجز: ${title}`,
  ratingAria: (rating, count) => `التقييم ${rating} من 5 من ${count} مراجعة`,

  howTitle: 'كيف يعمل',
  step1Title: 'اختر تجربة',
  step1Text: 'قارن الأطباق والمضيفين والمدة والسعر للشخص.',
  step2Title: 'احجز',
  step2Text: 'اختر التاريخ وعدد الضيوف، ثم أرسل طلب الحجز.',
  step3Title: 'استمتع',
  step3Text: 'التقِ بمضيفك، واطبخا معًا أو اجلس إلى المائدة.',

  hostTitle: 'قدّم تجاربك الغذائية على بنين',
  hostText: 'انشر وجباتك أو ورشاتك في سيدي بلعباس. أنت تختار القائمة والمواعيد والسعر.',
  hostCta: 'كن مضيفًا',
  hostFamiliesTitle: 'العائلات',
  hostFamiliesText: 'استقبل الزوار لوجبة منزلية.',
  hostCooksTitle: 'الطبّاخون',
  hostCooksText: 'علّم طبقًا تقليديًا في ورشة.',
  hostRestaurantsTitle: 'المطاعم',
  hostRestaurantsText: 'قدّم تذوقًا للأطباق المحلية.',

  footerTagline: 'تجارب الطبخ الجزائري مع مضيفين محليين.',
  footerExplore: 'استكشف',
  footerHosts: 'المضيفون',
  footerAbout: 'من نحن',
  footerHelp: 'المساعدة والتواصل',
  footerTerms: 'الشروط والخصوصية',
  footerCopyright: (year) => `© ${year} بنين · سيدي بلعباس، الجزائر`,
}

export const HOME_LABELS = { en, fr, ar }

const LOCALES = { en: 'en-US', fr: 'fr-FR', ar: 'ar-DZ' }

/** Accepts codes like "ar", "fr-FR" or "en-GB". Falls back to English. */
export function getHomeLabels(language = 'en') {
  return HOME_LABELS[baseLanguage(language)] ?? en
}

export function localeFor(language = 'en') {
  return LOCALES[baseLanguage(language)] ?? language
}

export function directionFor(language = 'en') {
  return baseLanguage(language) === 'ar' ? 'rtl' : 'ltr'
}

function baseLanguage(language) {
  return String(language).toLowerCase().split('-')[0]
}

/**
 * Default dropdown options matching the approved design. Values are UI
 * identifiers, not database values: replace them with the values your
 * mapped cards use for `typeValue` and `regionValue`.
 */
export function buildDefaultRegionOptions(labels) {
  return [
    { value: 'sidi-bel-abbes', label: labels.regionSidiBelAbbes },
    { value: 'oran', label: labels.regionOranSoon, disabled: true },
    { value: 'tlemcen', label: labels.regionTlemcenSoon, disabled: true },
  ]
}

export function buildDefaultTypeOptions(labels) {
  return [
    { value: 'all', label: labels.typeAll, chipLabel: labels.chipAll },
    { value: 'home', label: labels.typeHome, chipLabel: labels.chipHome },
    { value: 'workshop', label: labels.typeWorkshop, chipLabel: labels.chipWorkshop },
    { value: 'tasting', label: labels.typeTasting, chipLabel: labels.chipTasting },
  ]
}

export function buildGuestOptions(labels, max = 6) {
  return Array.from({ length: max }, (_, index) => {
    const n = index + 1
    return { value: String(n), label: labels.guests(n, n === max) }
  })
}