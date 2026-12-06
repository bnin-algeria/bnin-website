
import { createContext, useContext, useState } from 'react'

const LanguageContext = createContext()

const translations = {
  ar: {
    home: 'الرئيسية',
    discover: 'اكتشف التجارب',
    destinations: 'الوجهات',
    ourStory: 'قصتنا',
    bookings: 'حجوزاتي',
    login: 'تسجيل الدخول',
    logout: 'تسجيل الخروج',
    profile: 'ملفي الشخصي',
    startJourney: 'ابدأ رحلتك',
    discoverFood: 'اكتشف تجارب الطعام',
    heroTitle: 'ليست مجرد وجبة، إنها حكاية تُعاش.',
    heroDescription: 'اكتشف الجزائر من خلال نكهاتها وتقاليدها وأهلها.',
    foodPassport: 'جواز سفري الغذائي',
    earnedStamps: 'الأختام المكتسبة',
    discoveredWilayas: 'الولايات المكتشفة',
    myStamps: 'أختام رحلتي',
    emptyPassport: 'جوازك ينتظر أول ختم!',
    personalInfo: 'المعلومات الشخصية',
    fullName: 'الاسم الكامل',
    saveChanges: 'حفظ التعديلات',
    backHome: 'العودة إلى الرئيسية',
  },

  fr: {
    home: 'Accueil',
    discover: 'Découvrir les expériences',
    destinations: 'Destinations',
    ourStory: 'Notre histoire',
    bookings: 'Mes réservations',
    login: 'Connexion',
    logout: 'Déconnexion',
    profile: 'Mon profil',
    startJourney: 'Commencer votre voyage',
    discoverFood: 'Découvrir les expériences culinaires',
    heroTitle: 'Bien plus qu’un repas, une histoire à vivre.',
    heroDescription: 'Découvrez l’Algérie à travers ses saveurs, ses traditions et ses habitants.',
    foodPassport: 'Mon passeport culinaire',
    earnedStamps: 'Tampons obtenus',
    discoveredWilayas: 'Wilayas découvertes',
    myStamps: 'Les tampons de mon voyage',
    emptyPassport: 'Votre passeport attend son premier tampon !',
    personalInfo: 'Informations personnelles',
    fullName: 'Nom complet',
    saveChanges: 'Enregistrer les modifications',
    backHome: 'Retour à l’accueil',
  },

  en: {
    home: 'Home',
    discover: 'Discover experiences',
    destinations: 'Destinations',
    ourStory: 'Our story',
    bookings: 'My bookings',
    login: 'Log in',
    logout: 'Log out',
    profile: 'My profile',
    startJourney: 'Start your journey',
    discoverFood: 'Discover food experiences',
    heroTitle: 'More than a meal, a story to experience.',
    heroDescription: 'Discover Algeria through its flavors, traditions and people.',
    foodPassport: 'My Food Passport',
    earnedStamps: 'Earned stamps',
    discoveredWilayas: 'Wilayas discovered',
    myStamps: 'My journey stamps',
    emptyPassport: 'Your passport is waiting for its first stamp!',
    personalInfo: 'Personal information',
    fullName: 'Full name',
    saveChanges: 'Save changes',
    backHome: 'Back to home',
  },
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('ar')

  const t = (key) => translations[language][key] || key

  const direction = language === 'ar' ? 'rtl' : 'ltr'

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      t,
      direction
    }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
