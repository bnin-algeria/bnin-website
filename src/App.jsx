
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import './App.css'
import Host from './Host'
import Auth from './Auth'
import Admin from './Admin'
import HostDashboard from './HostDashboard'
import ExperienceDetails from './ExperienceDetails'
import BookingForm from './BookingForm'
import MyBookings from './MyBookings'
import Profile from './Profile'
import { useLanguage } from './LanguageContext'
import { HomePageContainer } from './features/home'
import { createExperienceCardMapper, typeLabelFor, typeToneFor } from './features/home/createExperienceCardMapper'
import { getHomeLabels } from './features/home/labels'

const wilayas = [
  'سيدي بلعباس',
  'أدرار',
  'الشلف',
  'الأغواط',
  'أم البواقي',
  'باتنة',
  'بجاية',
  'بسكرة',
  'بشار',
  'البليدة',
  'البويرة',
  'تمنراست',
  'تبسة',
  'تلمسان',
  'تيارت',
  'تيزي وزو',
  'الجزائر العاصمة',
  'الجلفة',
  'جيجل',
  'سطيف',
  'سعيدة',
  'سكيكدة',
  'عنابة',
  'قالمة',
  'قسنطينة',
  'المدية',
  'مستغانم',
  'المسيلة',
  'معسكر',
  'ورقلة',
  'وهران',
  'البيض',
  'إليزي',
  'برج بوعريريج',
  'بومرداس',
  'الطارف',
  'تندوف',
  'تيسمسيلت',
  'الوادي',
  'خنشلة',
  'سوق أهراس',
  'تيبازة',
  'ميلة',
  'عين الدفلى',
  'النعامة',
  'عين تموشنت',
  'غرداية',
  'غليزان',
  'تيميمون',
  'برج باجي مختار',
  'أولاد جلال',
  'بني عباس',
  'عين صالح',
  'عين قزام',
  'تقرت',
  'جانت',
  'المغير',
  'المنيعة',
]
const wilayaTranslations = {
  'سيدي بلعباس': { fr: 'Sidi Bel Abbès', en: 'Sidi Bel Abbès' },
  'أدرار': { fr: 'Adrar', en: 'Adrar' },
  'الشلف': { fr: 'Chlef', en: 'Chlef' },
  'الأغواط': { fr: 'Laghouat', en: 'Laghouat' },
  'أم البواقي': { fr: 'Oum El Bouaghi', en: 'Oum El Bouaghi' },
  'باتنة': { fr: 'Batna', en: 'Batna' },
  'بجاية': { fr: 'Béjaïa', en: 'Bejaia' },
  'بسكرة': { fr: 'Biskra', en: 'Biskra' },
  'بشار': { fr: 'Béchar', en: 'Bechar' },
  'البليدة': { fr: 'Blida', en: 'Blida' },
  'البويرة': { fr: 'Bouira', en: 'Bouira' },
  'تمنراست': { fr: 'Tamanrasset', en: 'Tamanrasset' },
  'تبسة': { fr: 'Tébessa', en: 'Tebessa' },
  'تلمسان': { fr: 'Tlemcen', en: 'Tlemcen' },
  'تيارت': { fr: 'Tiaret', en: 'Tiaret' },
  'تيزي وزو': { fr: 'Tizi Ouzou', en: 'Tizi Ouzou' },
  'الجزائر العاصمة': { fr: 'Alger', en: 'Algiers' },
  'الجلفة': { fr: 'Djelfa', en: 'Djelfa' },
  'جيجل': { fr: 'Jijel', en: 'Jijel' },
  'سطيف': { fr: 'Sétif', en: 'Setif' },
  'سعيدة': { fr: 'Saïda', en: 'Saida' },
  'سكيكدة': { fr: 'Skikda', en: 'Skikda' },
  'عنابة': { fr: 'Annaba', en: 'Annaba' },
  'قالمة': { fr: 'Guelma', en: 'Guelma' },
  'قسنطينة': { fr: 'Constantine', en: 'Constantine' },
  'المدية': { fr: 'Médéa', en: 'Medea' },
  'مستغانم': { fr: 'Mostaganem', en: 'Mostaganem' },
  'المسيلة': { fr: 'M’Sila', en: "M'Sila" },
  'معسكر': { fr: 'Mascara', en: 'Mascara' },
  'ورقلة': { fr: 'Ouargla', en: 'Ouargla' },
  'وهران': { fr: 'Oran', en: 'Oran' },
  'البيض': { fr: 'El Bayadh', en: 'El Bayadh' },
  'إليزي': { fr: 'Illizi', en: 'Illizi' },
  'برج بوعريريج': { fr: 'Bordj Bou Arréridj', en: 'Bordj Bou Arreridj' },
  'بومرداس': { fr: 'Boumerdès', en: 'Boumerdes' },
  'الطارف': { fr: 'El Tarf', en: 'El Tarf' },
  'تندوف': { fr: 'Tindouf', en: 'Tindouf' },
  'تيسمسيلت': { fr: 'Tissemsilt', en: 'Tissemsilt' },
  'الوادي': { fr: 'El Oued', en: 'El Oued' },
  'خنشلة': { fr: 'Khenchela', en: 'Khenchela' },
  'سوق أهراس': { fr: 'Souk Ahras', en: 'Souk Ahras' },
  'تيبازة': { fr: 'Tipaza', en: 'Tipaza' },
  'ميلة': { fr: 'Mila', en: 'Mila' },
  'عين الدفلى': { fr: 'Aïn Defla', en: 'Ain Defla' },
  'النعامة': { fr: 'Naâma', en: 'Naama' },
  'عين تموشنت': { fr: 'Aïn Témouchent', en: 'Ain Temouchent' },
  'غرداية': { fr: 'Ghardaïa', en: 'Ghardaia' },
  'غليزان': { fr: 'Relizane', en: 'Relizane' },
  'تيميمون': { fr: 'Timimoun', en: 'Timimoun' },
  'برج باجي مختار': { fr: 'Bordj Badji Mokhtar', en: 'Bordj Badji Mokhtar' },
  'أولاد جلال': { fr: 'Ouled Djellal', en: 'Ouled Djellal' },
  'بني عباس': { fr: 'Béni Abbès', en: 'Beni Abbes' },
  'عين صالح': { fr: 'In Salah', en: 'In Salah' },
  'عين قزام': { fr: 'In Guezzam', en: 'In Guezzam' },
  'تقرت': { fr: 'Touggourt', en: 'Touggourt' },
  'جانت': { fr: 'Djanet', en: 'Djanet' },
  'المغير': { fr: 'El M’Ghair', en: "El M'Ghair" },
  'المنيعة': { fr: 'El Meniaa', en: 'El Meniaa' },
}

const regions = [
  {
    name: 'سيدي بلعباس',
    image: '/regions/sidi-bel-abbes.jpg',
    subtitle: 'حكايات من قلب الغرب الجزائري',
    number: '01',
    translations: {
      fr: {
        name: 'Sidi Bel Abbès',
        subtitle: 'Histoires au cœur de l’Ouest algérien',
      },
      en: {
        name: 'Sidi Bel Abbès',
        subtitle: 'Stories from the heart of western Algeria',
      },
    },
  },
  {
    name: 'الجزائر العاصمة',
    image: '/regions/algiers.jpg',
    subtitle: 'نكهات البحر والمدينة',
    number: '02',
    translations: {
      fr: {
        name: 'Alger',
        subtitle: 'Saveurs de la mer et de la ville',
      },
      en: {
        name: 'Algiers',
        subtitle: 'Flavors of the sea and the city',
      },
    },
  },
  {
    name: 'قسنطينة',
    image: '/regions/constantine.jpg',
    subtitle: 'تراث شرقي عريق',
    number: '03',
    translations: {
      fr: {
        name: 'Constantine',
        subtitle: 'Un riche patrimoine oriental',
      },
      en: {
        name: 'Constantine',
        subtitle: 'A rich eastern heritage',
      },
    },
  },
  {
    name: 'تيزي وزو',
    image: '/regions/tizi-ouzou.jpg',
    subtitle: 'ضيافة القبائل',
    number: '04',
    translations: {
      fr: {
        name: 'Tizi Ouzou',
        subtitle: 'L’hospitalité kabyle',
      },
      en: {
        name: 'Tizi Ouzou',
        subtitle: 'Kabyle hospitality',
      },
    },
  },
  {
    name: 'تلمسان',
    image: '/regions/tlemcen.jpg',
    subtitle: 'أصالة الغرب الجزائري',
    number: '05',
    translations: {
      fr: {
        name: 'Tlemcen',
        subtitle: 'L’authenticité de l’Ouest algérien',
      },
      en: {
        name: 'Tlemcen',
        subtitle: 'The authenticity of western Algeria',
      },
    },
  },
]

function App() {
  const { language, setLanguage, t, direction } = useLanguage()
  const [showHost, setShowHost] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [showHostDashboard, setShowHostDashboard] = useState(false)
    const [session, setSession] = useState(null)
    const [profile, setProfile] = useState(null)
const [hostApplication, setHostApplication] = useState(null)
const [showAccountMenu, setShowAccountMenu] = useState(false)
const [notifications, setNotifications] = useState([])
const [unreadCount, setUnreadCount] = useState(0)
const [showNotifications, setShowNotifications] = useState(false)
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session)
      })

    return () => subscription.unsubscribe()
  }, [])

useEffect(() => {
  let isActive = true

  const loadProfile = async () => {
    if (!session?.user?.id) {
      setProfile(null)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle()

    if (!isActive) return

    if (error) {
      console.error('Profile loading error:', error.message)
      return
    }

    setProfile(data)
  }

  loadProfile()

  return () => {
    isActive = false
  }
}, [session?.user?.id])

  useEffect(() => {
    const loadNotifications = async () => {
      if (!session?.user?.id) {
        setNotifications([])
        setUnreadCount(0)
        return
      }

      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(30)

      if (error) {
        console.error('Notifications error:', error.message)
        return
      }

      setNotifications(data || [])
      setUnreadCount((data || []).filter(
        (notification) => !notification.is_read
      ).length)
    }

    loadNotifications()
  }, [session])

  const [showAuth, setShowAuth] = useState(false)
const [authAccountType, setAuthAccountType] = useState('tourist')
const [authMode, setAuthMode] = useState('login')
  const [search, setSearch] = useState('')
  const [selectedWilaya, setSelectedWilaya] = useState('سيدي بلعباس')
  const [experiences, setExperiences] = useState([])
  const [experienceStatus, setExperienceStatus] = useState('loading')
  const [experienceReloadKey, setExperienceReloadKey] = useState(0)
  const [selectedExperience, setSelectedExperience] = useState(null)
  const [showBooking, setShowBooking] = useState(false)
  const [showMyBookings, setShowMyBookings] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  useEffect(() => {
  const loadExperiences = async () => {
    setExperienceStatus('loading')

    const { data, error } = await supabase
      .from('experiences')
      .select('*')
      .eq('status', 'approved')
      .eq('is_active', true)
      .eq('is_archived', false)

    if (error) {
      console.error('Experiences loading error:', error.message)
      setExperienceStatus('error')
      return
    }

    setExperiences(data || [])
    setExperienceStatus('success')
  }

  loadExperiences()
}, [experienceReloadKey])
useEffect(() => {
  if (session) {
    setShowAuth(false)
  }
}, [session])

useEffect(() => {
  const getHostApplication = async () => {
    if (!session) {
      setHostApplication(null)
      return
    }

    const { data, error } = await supabase
      .from('host_applications')
      .select('status')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error('Host application error:', error.message)
      return
    }

    setHostApplication(data)

    const accountType = session.user.user_metadata?.account_type

    if (accountType === 'host' || data) {
      setShowAuth(false)
      setShowAdmin(false)
      setShowProfile(false)
      setShowMyBookings(false)

      if (data?.status === 'approved') {
        setShowHost(false)
        setShowHostDashboard(true)
      } else {
        setShowHostDashboard(false)
        setShowHost(true)
      }
    }
  }

  getHostApplication()
}, [session])

 if (showHostDashboard) {
  return (
    <HostDashboard
      onBack={() => {
        setShowHostDashboard(false)
        setShowHost(false)
        setShowAdmin(false)
        setShowProfile(false)
        setShowMyBookings(false)
        setShowBooking(false)
        setSelectedExperience(null)
      }}
    />
  )
}
if (showHost) {
  return <Host />
}

if (showAdmin && profile?.role === 'admin') {
  return <Admin />
}
  if (showAuth) {
  return (
    <Auth
      onBack={() => setShowAuth(false)}
      initialAccountType={authAccountType}
      initialMode={authMode}
    />
  )
}

  const photo = (id, width = 1200) =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

  const filtered = experiences.filter((item) =>
  item.wilaya === selectedWilaya &&
  `${item.title} ${item.wilaya} ${item.experience_type}`
    .toLowerCase()
    .includes(search.toLowerCase())
)

  const chooseWilaya = (name) => {
    setSelectedWilaya(name)
    setSearch('')
  }
  const homeLabels = getHomeLabels(language)

const mapExperienceToCard = createExperienceCardMapper({
  id: (record) => record.id,

  title: (record) =>
    language === 'fr'
      ? record.title_fr || record.title
      : language === 'en'
        ? record.title_en || record.title
        : record.title,

  imageUrl: (record) => record.image_url || '/bnin-dish.webp',

  imageAlt: (record) => record.title,
   regionValue: (record) =>
  record.wilaya === 'سيدي بلعباس'
    ? 'sidi-bel-abbes'
    : record.wilaya,

  typeValue: (record) =>
    record.experience_type === 'meal'
      ? 'home'
      : record.experience_type,

  typeLabel: (record, labels) => {
    const type = record.experience_type === 'meal'
      ? 'home'
      : record.experience_type

    return typeLabelFor(type, labels)
  },

  typeTone: (record) =>
    typeToneFor(
      record.experience_type === 'meal'
        ? 'home'
        : record.experience_type
    ),

  durationMinutes: (record) => record.duration_minutes,
  maxGuests: (record) => record.max_guests,
  price: (record) => record.price,

  source: (record) => record,
})

const homeExperiences = experiences.map((record) =>
  mapExperienceToCard(record, homeLabels)
)
const accountSlot = session ? (
  <>
    <div className="notifications-menu">
      <button
        type="button"
        className="notification-trigger"
        onClick={() => setShowNotifications(!showNotifications)}
        aria-label="الإشعارات"
      >
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {showNotifications && (
        <div className="notifications-dropdown">
          <div className="notifications-heading">
            <h3>{t('notifications')}</h3>
            <span>{unreadCount} غير مقروء</span>
          </div>

          {notifications.length === 0 ? (
            <div className="notifications-empty">
              لا توجد إشعارات حالياً
            </div>
          ) : (
            <div className="notifications-list">
              {notifications.map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  className={`notification-item ${
                    notification.is_read ? 'read' : 'unread'
                  }`}
                  onClick={async () => {
                    if (!notification.is_read) {
                      const { error } = await supabase
                        .from('notifications')
                        .update({ is_read: true })
                        .eq('id', notification.id)
                        .eq('user_id', session.user.id)

                      if (error) {
                        alert(error.message)
                        return
                      }

                      setNotifications((previous) =>
                        previous.map((item) =>
                          item.id === notification.id
                            ? { ...item, is_read: true }
                            : item
                        )
                      )

                      setUnreadCount((previous) =>
                        Math.max(0, previous - 1)
                      )
                    }
                  }}
                >
                  <span className="notification-dot" />

                  <span className="notification-content">
                    <strong>{notification.title}</strong>
                    <span>{notification.message}</span>
                    <small>
                      {new Date(notification.created_at).toLocaleString(
                        language === 'ar' ? 'ar-DZ' :
                        language === 'fr' ? 'fr-DZ' :
                        'en-US'
                      )}
                    </small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>

    <div className="account-menu">
      <button
        className="account-trigger"
        type="button"
        onClick={() => setShowAccountMenu(!showAccountMenu)}
        aria-expanded={showAccountMenu}
      >
        <span className="account-avatar">
          <img src="/bnin-logo.png" alt="BNIN" />
        </span>

        <span className="account-label">
          {profile?.full_name || session.user.email}
        </span>

        <span className="account-chevron">⌄</span>
      </button>

      {showAccountMenu && (
        <div className="account-dropdown">
          <div className="account-dropdown-heading">
            <span>
              {language === 'ar' ? 'حسابك في بنين' :
               language === 'fr' ? 'Votre compte BNIN' :
               'Your BNIN account'}
            </span>

            <small>
              {language === 'ar' ? 'مرحباً بك في BNIN' :
               language === 'fr' ? 'Bienvenue chez BNIN' :
               'Welcome to BNIN'}
            </small>
          </div>

          <button onClick={() => {
            setShowAccountMenu(false)
            setShowProfile(true)
          }}>
            {t('profile')}
          </button>

          {profile?.role === 'tourist' && (
            <button onClick={() => {
              setShowAccountMenu(false)
              setShowMyBookings(true)
            }}>
              {t('bookings')}
            </button>
          )}

          {hostApplication?.status === 'approved' && (
            <button onClick={() => {
              setShowAccountMenu(false)
              setShowHostDashboard(true)
            }}>
              {language === 'ar' ? 'لوحة المضيف' :
               language === 'fr' ? 'Espace hôte' :
               'Host dashboard'}
            </button>
          )}

          {profile?.role === 'admin' && (
            <button onClick={() => {
              setShowAccountMenu(false)
              setShowAdmin(true)
            }}>
              {language === 'ar' ? 'لوحة الإدارة' :
               language === 'fr' ? 'Administration' :
               'Admin dashboard'}
            </button>
          )}

          <button
            className="account-logout"
            onClick={async () => {
              setShowAccountMenu(false)
              const { error } = await supabase.auth.signOut()
              if (error) alert(error.message)
            }}
          >
            {t('logout')}
          </button>
        </div>
      )}
    </div>
  </>
) : null

const handleHomeNavigate = (destination) => {
  switch (destination) {
    case 'home':
      setShowAuth(false)
      setShowHost(false)
      setShowAdmin(false)
      setShowHostDashboard(false)
      setShowProfile(false)
      setShowMyBookings(false)
      setShowBooking(false)
      setSelectedExperience(null)
      break

    case 'touristLogin':
      setAuthAccountType('tourist')
      setAuthMode('login')
      setShowAuth(true)
      break

    case 'hostLogin':
      setAuthAccountType('host')
      setAuthMode('login')
      setShowAuth(true)
      break

    case 'hostSignup':
      if (session) {
        setShowHost(true)
      } else {
        setAuthAccountType('host')
        setAuthMode('signup')
        setShowAuth(true)
      }
      break

    case 'about':
    case 'help':
    case 'terms':
      break

    default:
      break
  }
}

  if (showProfile && session) {
  return (
    <Profile
      profile={profile}
      session={session}
      hostApplication={hostApplication}
      onBack={() => setShowProfile(false)}
     onMyBookings={() => {
  setShowProfile(false)
  setShowMyBookings(true)
}}
      onHostDashboard={() => setShowHostDashboard(true)}
    />
  )
}
  if (showMyBookings) {
  return (
    <MyBookings
      onBack={() => setShowMyBookings(false)}
    />
  )
}
  if (showBooking && selectedExperience && profile?.role === 'tourist') {
  return (
    <BookingForm
      experience={selectedExperience}
      onBack={() => setShowBooking(false)}
      onSuccess={() => {
        setShowBooking(false)
        setSelectedExperience(null)
        setShowMyBookings(true)
      }}
    />
  )
}

if (selectedExperience) {
  return (
    <ExperienceDetails
      experience={selectedExperience}
      onBack={() => setSelectedExperience(null)}
      onBook={profile?.role === 'tourist'
        ? () => setShowBooking(true)
        : undefined}
    />
  )
}
return (
  <HomePageContainer
    experiences={homeExperiences}
    status={experienceStatus}
    onRetry={() => setExperienceReloadKey((key) => key + 1)}
    language={language}
    languages={[
      { code: 'ar', label: 'العربية' },
      { code: 'fr', label: 'Français' },
      { code: 'en', label: 'English' },
    ]}
    onLanguageChange={setLanguage}
    onNavigate={handleHomeNavigate}
    hiddenDestinations={['about', 'help', 'terms']}
    onBook={(card) => setSelectedExperience(card.source)}
    accountSlot={accountSlot}
  />
)
}

export default App


