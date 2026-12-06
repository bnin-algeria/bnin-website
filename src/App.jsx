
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
  const [search, setSearch] = useState('')
  const [selectedWilaya, setSelectedWilaya] = useState('سيدي بلعباس')
  const [experiences, setExperiences] = useState([])
  const [selectedExperience, setSelectedExperience] = useState(null)
  const [showBooking, setShowBooking] = useState(false)
  const [showMyBookings, setShowMyBookings] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
useEffect(() => {
  if (session) {
    setShowAuth(false)
  }
}, [session])
useEffect(() => {
  const getExperiences = async () => {
    const { data, error } = await supabase
      .from('experiences')
      .select('*')
      .eq('status', 'approved')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Experiences error:', error.message)
      return
    }

    setExperiences(data || [])
  }

  getExperiences()
}, [])
  useEffect(() => {
  const getProfile = async () => {
    if (!session) {
      setProfile(null)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()

    if (error) {
      console.error('Profile error:', error.message)
      return
    }

    setProfile(data)
  }

  getProfile()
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
  }

  getHostApplication()
}, [session])
 if (showHostDashboard) {
  return <HostDashboard />
}

if (showHost) {
  return <Host />
}

if (showAdmin && session?.user?.email === 'ziatendjihene@gmail.com') {
  return <Admin />
}
  if (showAuth) {
  return <Auth onBack={() => setShowAuth(false)} />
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
  if (showBooking && selectedExperience) {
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
      onBook={() => setShowBooking(true)}
    />
  )
}
return (
  
    <div className="site" dir={direction}>

     
<header className="header">
  <a href="#home" className="logo">
  <img
  src="/bnin-logo.png"
  alt="Bnin"
  className="logo-image"
/>
  <span className="logo-tagline">
    {language === 'ar'
      ? 'نكهة الجزائر'
      : language === 'fr'
        ? 'Les saveurs de l’Algérie'
        : 'Flavors of Algeria'}
  </span>
</a>
  <nav className="navigation">
  <a href="#home">{t('home')}</a>
  <a href="#discover">{t('discover')}</a>
  <a href="#regions">{t('destinations')}</a>
  <a href="#about">{t('ourStory')}</a>
  <button className="nav-bookings" onClick={() => setShowMyBookings(true)}>
    {t('bookings')}
  </button>
</nav>

  <div className="header-actions">
    <select
  className="language"
  value={language}
  onChange={(e) => setLanguage(e.target.value)}
  aria-label="Choose language"
>
  <option value="ar">AR</option>
  <option value="fr">FR</option>
  <option value="en">EN</option>
</select>

   
{session ? (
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
        <h3>
          {language === 'ar' ? 'الإشعارات' :
           language === 'fr' ? 'Notifications' :
           'Notifications'}
        </h3>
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

        <button onClick={() => {
          setShowAccountMenu(false)
          setShowMyBookings(true)
        }}>
          {t('bookings')}
        </button>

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

        {session?.user?.email === 'ziatendjihene@gmail.com' && (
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
) : (
  <button
    className="account-login"
    onClick={() => setShowAuth(true)}
  >
    {t('login')}
  </button>
)}

    <a href="#discover" className="header-cta">
  {t('startJourney')} <span>←</span>
</a>
  </div>
</header>

      <main>

       
<section className="hero" id="home">
  <div
    className="hero-image"
    style={{
      backgroundImage: `linear-gradient(90deg, rgba(22,37,28,.15), rgba(22,37,28,.82)), url('/bnin-table.webp')`
    }}
  />

  <div className="hero-content">

    <div className="eyebrow light">
      <span className="eyebrow-line"></span>
      {language === 'ar'
        ? 'رحلتنا تبدأ من سيدي بلعباس'
        : language === 'fr'
          ? 'Notre voyage commence à Sidi Bel Abbès'
          : 'Our journey begins in Sidi Bel Abbès'}
    </div>

    <h1>
      {language === 'ar' ? (
        <>
          ليست مجرد وجبة،
          <br />
          إنها <em>حكاية</em> تُعاش.
        </>
      ) : language === 'fr' ? (
        <>
          Bien plus qu’un repas,
          <br />
          une <em>histoire</em> à vivre.
        </>
      ) : (
        <>
          More than a meal,
          <br />
          a <em>story</em> to experience.
        </>
      )}
    </h1>

    <p>
      {language === 'ar'
        ? 'من موائد العائلات إلى أسرار الطهاة المحليين، اكتشف الجزائر من خلال نكهاتها وتقاليدها وأهلها.'
        : language === 'fr'
          ? 'Des tables familiales aux secrets des chefs locaux, découvrez l’Algérie à travers ses saveurs, ses traditions et ses habitants.'
          : 'From family tables to the secrets of local cooks, discover Algeria through its flavors, traditions and people.'}
    </p>

    <a href="#discover" className="hero-button">
      {t('discoverFood')}
      <span>←</span>
    </a>

    <div className="hero-caption">
      <span>01 / 03</span>
      <span className="caption-line"></span>
      <span>
        {language === 'ar'
          ? 'رحلة عبر النكهات الجزائرية'
          : language === 'fr'
            ? 'Un voyage à travers les saveurs algériennes'
            : 'A journey through Algerian flavors'}
      </span>
    </div>

  </div>

  <div className="hero-side-note">
    ALGERIAN CULINARY CULTURE
  </div>
</section>


       

<section className="manifesto" id="about">
  <div className="manifesto-editorial">

    <div className="manifesto-photo">
      <img
        src="/bnin-hospitality.jpg"
        alt={
          language === 'ar'
            ? 'مائدة جزائرية تقليدية'
            : language === 'fr'
              ? 'Table traditionnelle algérienne'
              : 'Traditional Algerian table'
        }
      />

      <span className="manifesto-photo-caption">
        BNIN — ALGERIAN FOOD CULTURE
      </span>
    </div>

    <div className="manifesto-story">

      <div className="manifesto-label">
        <span className="small-line"></span>
        {language === 'ar'
          ? 'حكاية بنين'
          : language === 'fr'
            ? 'L’histoire de BNIN'
            : 'The story of BNIN'}
      </div>

      <span className="manifesto-number">01 / OUR PHILOSOPHY</span>

      <h2>
        {language === 'ar' ? (
          <>
            لكل طبق
            <br />
            <span>جذور،</span>
            ولكل مائدة
            <br />
            حكاية.
          </>
        ) : language === 'fr' ? (
          <>
            Chaque plat
            <br />
            a ses <span>racines,</span>
            chaque table
            <br />
            son histoire.
          </>
        ) : (
          <>
            Every dish
            <br />
            has <span>roots,</span>
            every table
            <br />
            has a story.
          </>
        )}
      </h2>

      <p>
        {language === 'ar'
          ? 'في بنين، نؤمن أن الطريق إلى اكتشاف الجزائر يبدأ من مائدتها. نجمع بين المسافرين وأصحاب الذوق الأصيل، لنشارك وصفاتنا وتقاليدنا وحكاياتنا، تجربةً بعد تجربة.'
          : language === 'fr'
            ? 'Chez BNIN, nous croyons que découvrir l’Algérie commence à sa table. Nous réunissons voyageurs et passionnés pour partager recettes, traditions et histoires, expérience après expérience.'
            : 'At BNIN, we believe discovering Algeria begins at its table. We bring travelers and local hosts together to share recipes, traditions and stories, one experience at a time.'}
      </p>

      <div className="manifesto-signature">
        <span>BNIN</span>
        <span className="manifesto-signature-line"></span>
        <span>
          {language === 'ar' ? 'نكهة الجزائر' :
           language === 'fr' ? 'Les saveurs de l’Algérie' :
           'Flavors of Algeria'}
        </span>
      </div>

    </div>
  </div>
</section>


<section className="regions" id="regions">
  <div className="section-top">
    <div>
      <span className="section-kicker">
        {language === 'ar'
          ? '01 — وجهاتنا'
          : language === 'fr'
            ? '01 — Nos destinations'
            : '01 — Our destinations'}
      </span>

      <h2>
        {language === 'ar'
          ? 'الجزائر، منطقةً بعد منطقة.'
          : language === 'fr'
            ? 'L’Algérie, région après région.'
            : 'Algeria, region by region.'}
      </h2>
    </div>

    <p>
      {language === 'ar'
        ? 'لكل منطقة مذاقها الخاص. اختر وجهتك واكتشف ما تخبئه موائدها.'
        : language === 'fr'
          ? 'Chaque région a ses propres saveurs. Choisissez votre destination et découvrez les trésors de ses tables.'
          : 'Every region has its own flavors. Choose your destination and discover the treasures waiting at its tables.'}
    </p>
  </div> 

        
<div className="region-grid">
  {regions.map((region) => (
    <a
      href="#discover"
      className="region-item"
      key={region.number}
      onClick={() => chooseWilaya(region.name)}
    >
      <img
        className="region-image"
        src={region.image}
        alt={region.name}
      />

      <span className="region-number">{region.number}</span>

      <div className="region-text">
        <h3>
          {language === 'ar'
            ? region.name
            : region.translations?.[language]?.name || region.name}
        </h3>

        <p>
          {language === 'ar'
            ? region.subtitle
            : region.translations?.[language]?.subtitle || region.subtitle}
        </p>
      </div>

      <span className="region-arrow">↖</span>
    </a>
  ))}
</div>

                
        </section>

        <section className="discover" id="discover">
  <div className="section-top">
    <div>
      <span className="section-kicker">
        {language === 'ar'
          ? '02 — تجارب مختارة'
          : language === 'fr'
            ? '02 — Expériences sélectionnées'
            : '02 — Selected experiences'}
      </span>

      <h2>
        {language === 'ar'
          ? 'اكتشف ما يُذاق ولا يُنسى.'
          : language === 'fr'
            ? 'Découvrez des saveurs inoubliables.'
            : 'Discover flavors worth remembering.'}
      </h2>
    </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <select
                value={selectedWilaya}
                onChange={(e) => chooseWilaya(e.target.value)}
                aria-label={
  language === 'ar' ? 'اختر الولاية' :
  language === 'fr' ? 'Choisir une wilaya' :
  'Choose a wilaya'
}
                style={{
                  padding: '12px',
                  border: '1px solid #d8d2c5',
                  background: '#fff',
                  color: '#263d30',
                  borderRadius: '4px',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  minWidth: '155px',
                  cursor: 'pointer'
                }}
              >
                {wilayas.map((wilaya) => (
  <option key={wilaya} value={wilaya}>
    {language === 'ar'
      ? wilaya
      : wilayaTranslations[wilaya]?.[language] || wilaya}
  </option>
))}
              </select>

              <div className="experience-search">
                <span>⌕</span>
                <input
                 placeholder={
  language === 'ar' ? 'ابحث عن طبق أو منطقة...' :
  language === 'fr' ? 'Rechercher un plat ou une région...' :
  'Search for a dish or region...'
}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="experience-grid">
           {filtered.map((item) => (
  <article className="experience-card" key={item.id}>
    <div className="experience-image">
      <img
  src={item.image_url || '/bnin-dish.webp'}
  alt={item.title}
/>

      <span className="experience-number">
        {String(item.id).padStart(2, '0')}
      </span>

      <span className="experience-category">
  {item.experience_type === 'meal'
    ? language === 'ar' ? 'وجبة تقليدية' : language === 'fr' ? 'Repas traditionnel' : 'Traditional meal'
    : item.experience_type === 'workshop'
      ? language === 'ar' ? 'ورشة طبخ' : language === 'fr' ? 'Atelier de cuisine' : 'Cooking workshop'
      : language === 'ar' ? 'تذوق' : language === 'fr' ? 'Dégustation' : 'Tasting'}
</span>
</div>

    <div className="experience-info">
      <span className="experience-place">
  ⌖ {language === 'ar'
    ? item.wilaya
    : wilayaTranslations[item.wilaya]?.[language] || item.wilaya}
  {' - '}
  {item.city}
</span>
      <h3>
  {language === 'ar'
    ? (item.title_ar || item.title)
    : language === 'fr'
      ? (item.title_fr || item.title)
      : (item.title_en || item.title)
  }
</h3>

      <a
  href="#experience"
  onClick={(event) => {
    event.preventDefault()
    setSelectedExperience(item)
  }}
>
  {language === 'ar' ? 'اكتشف التجربة' :
 language === 'fr' ? 'Découvrir l’expérience' :
 'Discover experience'} <span>←</span>
</a>
    </div>
  </article>
))}

            {filtered.length === 0 && (
              <div
                className="no-results"
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '45px 15px',
                  lineHeight: '2'
                }}
              >
                <h3 style={{ color: '#263d30' }}>
  {language === 'ar'
    ? `قريباً في ${selectedWilaya}`
    : language === 'fr'
      ? `Bientôt à ${wilayaTranslations[selectedWilaya]?.fr || selectedWilaya}`
      : `Coming soon to ${wilayaTranslations[selectedWilaya]?.en || selectedWilaya}`}
</h3>
               
<p>
  {language === 'ar'
    ? 'نعمل على اكتشاف تجارب الطعام الأصيلة في هذه الولاية وإضافتها إلى بنين.'
    : language === 'fr'
      ? 'Nous travaillons à découvrir des expériences culinaires authentiques dans cette wilaya et à les ajouter à BNIN.'
      : 'We are working to discover authentic food experiences in this wilaya and add them to BNIN.'}
</p>

                
<p>
  {language === 'ar' ? 'ترقبوا تجارب جديدة قريباً!' :
   language === 'fr' ? 'De nouvelles expériences arrivent bientôt !' :
   'Stay tuned for new experiences coming soon!'}
</p>

              </div>
            )}
          </div>

          <div className="all-experiences">
           
<a href="#regions">
  {language === 'ar' ? 'استكشف الوجهات' :
   language === 'fr' ? 'Explorer les destinations' :
   'Explore destinations'}
  <span>←</span>
</a>

        </div>
</section>

<section className="heritage">
  <div className="heritage-image">
    <img
    src="/bnin-table.webp"
      alt={
        language === 'ar'
          ? 'تجربة طعام'
          : language === 'fr'
            ? 'Expérience culinaire'
            : 'Food experience'
      }
    />
    <span className="heritage-stamp">BNIN · ALGERIA</span>
  </div>

  <div className="heritage-content">
    <span className="section-kicker">
      {language === 'ar'
        ? '03 — أكثر من مجرد طعام'
        : language === 'fr'
          ? '03 — Bien plus que de la nourriture'
          : '03 — More than just food'}
    </span>

    <h2>
      {language === 'ar' ? (
        <>
          نحفظ التراث،
          <br />
          <span>بمشاركته.</span>
        </>
      ) : language === 'fr' ? (
        <>
          Préserver notre patrimoine,
          <br />
          <span>en le partageant.</span>
        </>
      ) : (
        <>
          Preserving heritage,
          <br />
          <span>by sharing it.</span>
        </>
      )}
    </h2>

<p>
  {language === 'ar'
    ? 'بنين مساحة تجمع بين المسافرين والمضيفين المحليين، لتبقى وصفاتنا وعاداتنا وقصصنا حاضرة في ذاكرة كل من يزور الجزائر.'
    : language === 'fr'
      ? 'BNIN est un espace qui réunit les voyageurs et les hôtes locaux, pour préserver nos recettes, nos traditions et nos histoires dans la mémoire de chaque visiteur de l’Algérie.'
      : 'BNIN brings travelers and local hosts together, keeping our recipes, traditions and stories alive in the memories of everyone who visits Algeria.'}
</p>

<a href="#about" className="text-link">
  {language === 'ar'
    ? 'اكتشف حكاية بنين'
    : language === 'fr'
      ? 'Découvrez l’histoire de BNIN'
      : 'Discover the story of BNIN'}
  <span>←</span>
</a>
</div>
</section>

<section className="host-section">
  <span className="section-kicker">
    {language === 'ar'
      ? '04 — مجتمع المضيفين'
      : language === 'fr'
        ? '04 — Communauté des hôtes'
        : '04 — Host community'}
  </span>

  <h2>
    {language === 'ar'
      ? 'لديك حكاية تستحق أن تُشارك؟'
      : language === 'fr'
        ? 'Vous avez une histoire à partager ?'
        : 'Do you have a story worth sharing?'}
  </h2>

<p>
  {language === 'ar'
    ? 'شارك وصفات منطقتك وتجارب الضيافة الخاصة بك، وكن جزءاً من رحلة اكتشاف المطبخ الجزائري.'
    : language === 'fr'
      ? 'Partagez les recettes de votre région et vos expériences d’hospitalité, et participez à la découverte de la cuisine algérienne.'
      : 'Share your regional recipes and hospitality experiences, and be part of discovering Algerian cuisine.'}
</p>

          <button
  className="host-button"
  onClick={() => {
  if (session) {
    setShowHost(true)
  } else {
    setShowAuth(true)
  }
}}
>
  {language === 'ar'
    ? 'انضم إلى مجتمع المضيفين'
    : language === 'fr'
      ? 'Rejoindre la communauté des hôtes'
      : 'Join the host community'}
</button>
        </section>

      </main>

      <footer className="footer" id="login">
        <div className="footer-main">
          
<a href="#home" className="logo footer-logo">
  <img
    src="/bnin-logo.png"
    alt="Bnin Logo"
    className="footer-logo-image"
  />
</a>

          <p>
  {language === 'ar' ? 'نكهة الجزائر، حكاية تُعاش.' :
   language === 'fr' ? 'Les saveurs de l’Algérie, une histoire à vivre.' :
   'The flavors of Algeria, a story to experience.'}
</p>
        </div>

        <div className="footer-bottom">
          <span>
  {language === 'ar'
    ? '© 2026 BNIN. جميع الحقوق محفوظة.'
    : language === 'fr'
      ? '© 2026 BNIN. Tous droits réservés.'
      : '© 2026 BNIN. All rights reserved.'}
</span>

<span>
  {language === 'ar'
    ? 'صُنع بحب في الجزائر.'
    : language === 'fr'
      ? 'Fait avec amour en Algérie.'
      : 'Made with love in Algeria.'}
</span>
        </div>
      </footer>

    </div>
  )
}

export default App



