
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import { useLanguage } from './LanguageContext'

function Profile({ profile, session, hostApplication, onBack, onMyBookings, onHostDashboard }) {
    const { language, t, direction } = useLanguage()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [stamps, setStamps] = useState([])
  const [passportLoading, setPassportLoading] = useState(true)
  const [passportError, setPassportError] = useState('')

  const isHost = profile?.role === 'host'
const isTourist = profile?.role === 'tourist'
  console.log('User role:', profile?.role)
console.log('Is tourist:', isTourist)
console.log('Is host:', isHost)

  useEffect(() => {
    const getStamps = async () => {
      if (!session?.user?.id) {
        setStamps([])
        setPassportLoading(false)
        return
      }

      setPassportLoading(true)
      setPassportError('')

      const { data, error } = await supabase
        .from('food_passport_stamps')
        .select('*')
        .eq('user_id', session.user.id)
        .order('earned_at', { ascending: false })

      if (error) {
        console.error('Food passport error:', error.message)
        setPassportError(
  language === 'ar'
    ? 'تعذر تحميل جوازك الغذائي حالياً.'
    : language === 'fr'
      ? 'Impossible de charger votre passeport culinaire pour le moment.'
      : 'Unable to load your food passport at the moment.'
)
      } else {
        setStamps(data || [])
      }

      setPassportLoading(false)
    }

    getStamps()
  }, [session?.user?.id])

  const discoveredWilayas = [...new Set(stamps.map(stamp => stamp.wilaya))]
  const totalStamps = stamps.length

  const updateProfile = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', session.user.id)

    if (error) {
     setMessage(
  language === 'ar'
    ? 'تعذر تحديث الاسم: ' + error.message
    : language === 'fr'
      ? 'Impossible de mettre à jour le nom : ' + error.message
      : 'Unable to update name: ' + error.message
)
    } else {
      setMessage(
  language === 'ar'
    ? 'تم تحديث اسمك بنجاح.'
    : language === 'fr'
      ? 'Votre nom a été mis à jour avec succès.'
      : 'Your name has been updated successfully.'
)
    }

    setLoading(false)
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setMessage(
  language === 'ar'
    ? 'تعذر تسجيل الخروج: ' + error.message
    : language === 'fr'
      ? 'Impossible de se déconnecter : ' + error.message
      : 'Unable to log out: ' + error.message
)
    }
  }

  return (
    <div dir={direction} style={{
      minHeight: '100vh',
      background: '#F5F0E6',
      padding: '35px 20px',
      fontFamily: "'Tajawal', sans-serif",
      color: '#193D32'
    }}>
      <div style={{ maxWidth: '850px', margin: 'auto' }}>

        <button onClick={onBack} style={{
          background: '#823746',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          padding: '11px 22px',
          fontFamily: 'inherit',
          fontSize: '15px',
          cursor: 'pointer',
          marginBottom: '25px'
        }}>
          {language === 'ar'
  ? '← العودة إلى الرئيسية'
  : language === 'fr'
    ? '← Retour à l’accueil'
    : '← Back to home'}
        </button>

        <div style={{
          background: '#193D32',
          color: '#fff',
          borderRadius: '20px',
          padding: '35px 25px',
          textAlign: 'center'
        }}>
          <div style={{
            width: '85px',
            height: '85px',
            borderRadius: '50%',
            background: '#F5F0E6',
            color: '#823746',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '38px',
            margin: '0 auto 15px'
          }}>
            {(profile?.full_name || session.user.email || 'ب').charAt(0)}
          </div>

          <h1 style={{ margin: '0 0 8px', fontSize: '30px' }}>
           {profile?.full_name || (
  language === 'ar'
    ? 'مرحباً بك في بنين'
    : language === 'fr'
      ? 'Bienvenue chez Bnin'
      : 'Welcome to Bnin'
)}
          </h1>

          <p style={{ color: '#E8DCCB', margin: 0 }}>
            {session.user.email}
          </p>

          <span style={{
            display: 'inline-block',
            marginTop: '15px',
            padding: '7px 18px',
            borderRadius: '30px',
            background: '#F5F0E6',
            color: '#193D32'
          }}>
            {isHost
  ? language === 'ar'
    ? 'سائح ومضيف'
    : language === 'fr'
      ? 'Voyageur et hôte'
      : 'Tourist and host'
  : language === 'ar'
    ? 'سائح'
    : language === 'fr'
      ? 'Voyageur'
      : 'Tourist'}
          </span>
        </div>

        {/* جواز السفر الغذائي */}
        <div style={{
          background: '#193D32',
          color: '#fff',
          borderRadius: '20px',
          padding: '28px',
          marginTop: '25px',
          border: '1px solid #B69A70'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px'
          }}>
            <div>
              <span style={{
                color: '#D8BE91',
                fontSize: '12px',
                letterSpacing: '2px'
              }}>
                BNIN · FOOD PASSPORT
              </span>

              <h2 style={{
                fontSize: '27px',
                margin: '8px 0'
              }}>
               {language === 'ar'
  ? 'جواز سفري الغذائي'
  : language === 'fr'
    ? 'Mon passeport culinaire'
    : 'My Food Passport'}
              </h2>

              <p style={{
                color: '#E8DCCB',
                margin: 0,
                lineHeight: '1.8'
              }}>
               {language === 'ar'
  ? 'كل تجربة حكاية، وكل ولاية نكهة جديدة.'
  : language === 'fr'
    ? 'Chaque expérience raconte une histoire, chaque wilaya révèle une nouvelle saveur.'
    : 'Every experience tells a story, every wilaya reveals a new flavor.'}
              </p>
            </div>

            <div style={{
              width: '82px',
              height: '82px',
              border: '1px solid #B69A70',
              borderRadius: '50%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D8BE91'
            }}>
              <span style={{ fontSize: '28px' }}>✦</span>
              <small style={{ fontSize: '10px' }}>ALGERIA</small>
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '12px',
            marginTop: '25px',
            flexWrap: 'wrap'
          }}>
            <div style={passportStatStyle}>
              <strong>{totalStamps}</strong>
              <span>
  {language === 'ar'
    ? 'الأختام المكتسبة'
    : language === 'fr'
      ? 'Tampons obtenus'
      : 'Earned stamps'}
</span>
            </div>

            <div style={passportStatStyle}>
              <strong>{discoveredWilayas.length}</strong>
              <span>
  {language === 'ar'
    ? 'الولايات المكتشفة'
    : language === 'fr'
      ? 'Wilayas découvertes'
      : 'Wilayas discovered'}
</span>
            </div>
          </div>

          <div style={{
            borderTop: '1px solid rgba(255,255,255,.2)',
            marginTop: '25px',
            paddingTop: '20px'
          }}>
            <h3 style={{
              color: '#D8BE91',
              marginTop: 0,
              fontSize: '18px'
            }}>
             {language === 'ar'
  ? 'أختام رحلتي'
  : language === 'fr'
    ? 'Les tampons de mon voyage'
    : 'My journey stamps'}
            </h3>

            {passportLoading ? (
              <p style={{ color: '#E8DCCB' }}>
               {language === 'ar'
  ? 'جارٍ تحميل أختام جوازك...'
  : language === 'fr'
    ? 'Chargement des tampons de votre passeport...'
    : 'Loading your passport stamps...'}
              </p>
            ) : passportError ? (
              <p style={{ color: '#F0C5C5' }}>
                {passportError}
              </p>
            ) : stamps.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '20px 10px',
                color: '#E8DCCB'
              }}>
                <div style={{ fontSize: '38px', color: '#D8BE91' }}>
                  ✧
                </div>
                <p>
  {language === 'ar'
    ? 'جوازك ينتظر أول ختم!'
    : language === 'fr'
      ? 'Votre passeport attend son premier tampon !'
      : 'Your passport is waiting for its first stamp!'}
</p>
                <p style={{ fontSize: '13px', lineHeight: '1.8' }}>
                  {language === 'ar' ? (
  <>
    أكمل أول تجربة طعام عبر بنين، وابدأ جمع أختام رحلتك
    عبر الولايات الجزائرية.
  </>
) : language === 'fr' ? (
  <>
    Réalisez votre première expérience culinaire avec Bnin et commencez
    à collectionner les tampons de votre voyage à travers les wilayas algériennes.
  </>
) : (
  <>
    Complete your first food experience with Bnin and start collecting
    journey stamps across Algeria’s wilayas.
  </>
)}
                </p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
                gap: '12px'
              }}>
                {stamps.map((stamp) => (
                  <div key={stamp.id} style={{
                    background: 'rgba(255,255,255,.08)',
                    border: '1px solid #B69A70',
                    borderRadius: '12px',
                    padding: '16px 10px',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      width: '55px',
                      height: '55px',
                      border: '2px dashed #D8BE91',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 10px',
                      color: '#D8BE91',
                      fontSize: '24px'
                    }}>
                      ✦
                    </div>

                    <strong style={{
                      display: 'block',
                      color: '#fff',
                      fontSize: '14px',
                      marginBottom: '6px'
                    }}>
                      {stamp.dish_name}
                    </strong>

                    <span style={{
                      color: '#D8BE91',
                      fontSize: '12px'
                    }}>
                      {stamp.wilaya}
                    </span>

                    <p style={{
                      color: '#E8DCCB',
                      fontSize: '10px',
                      marginBottom: 0
                    }}>
                      {new Date(stamp.earned_at).toLocaleDateString(
  language === 'ar'
    ? 'ar-DZ'
    : language === 'fr'
      ? 'fr-DZ'
      : 'en-GB'
)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{
            borderTop: '1px solid rgba(255,255,255,.2)',
            marginTop: '22px',
            paddingTop: '18px'
          }}>
            <h3 style={{
              color: '#D8BE91',
              fontSize: '16px'
            }}>
             {language === 'ar'
  ? 'الولايات التي اكتشفتها'
  : language === 'fr'
    ? 'Les wilayas que j’ai découvertes'
    : 'Wilayas I have discovered'}
            </h3>

            {discoveredWilayas.length === 0 ? (
              <p style={{
                color: '#E8DCCB',
                fontSize: '13px'
              }}>
               {language === 'ar'
  ? 'ستظهر هنا الولايات التي تخوض فيها تجاربك الغذائية.'
  : language === 'fr'
    ? 'Les wilayas de vos expériences culinaires apparaîtront ici.'
    : 'The wilayas where you enjoy food experiences will appear here.'}
              </p>
            ) : (
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px'
              }}>
                {discoveredWilayas.map((wilaya) => (
                  <span key={wilaya} style={{
                    background: '#F5F0E6',
                    color: '#193D32',
                    padding: '8px 14px',
                    borderRadius: '30px',
                    fontSize: '13px'
                  }}>
                    ✦ {wilaya}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #EAE3D8',
          borderRadius: '18px',
          padding: '25px',
          marginTop: '22px'
        }}>
          <h2 style={{ marginTop: 0 }}>
  {language === 'ar'
    ? 'المعلومات الشخصية'
    : language === 'fr'
      ? 'Informations personnelles'
      : 'Personal information'}
</h2>

          <form onSubmit={updateProfile}>
            <label style={{ display: 'block', marginBottom: '8px' }}>
             {language === 'ar'
  ? 'الاسم الكامل'
  : language === 'fr'
    ? 'Nom complet'
    : 'Full name'}
            </label>

            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '13px',
                border: '1px solid #E5DED2',
                borderRadius: '9px',
                fontFamily: 'inherit',
                fontSize: '16px',
                marginBottom: '15px'
              }}
            />

            <label style={{ display: 'block', marginBottom: '8px' }}>
             {language === 'ar'
  ? 'البريد الإلكتروني'
  : language === 'fr'
    ? 'Adresse e-mail'
    : 'Email address'}
            </label>

            <input
              type="email"
              value={session.user.email || ''}
              disabled
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '13px',
                border: '1px solid #E5DED2',
                borderRadius: '9px',
                background: '#F5F0E6',
                fontFamily: 'inherit',
                fontSize: '15px',
                marginBottom: '18px'
              }}
            />

            <button type="submit" disabled={loading} style={{
              background: '#193D32',
              color: '#fff',
              border: 'none',
              borderRadius: '9px',
              padding: '12px 25px',
              fontFamily: 'inherit',
              fontSize: '15px',
              cursor: 'pointer'
            }}>
              {loading
  ? language === 'ar'
    ? 'جارٍ الحفظ...'
    : language === 'fr'
      ? 'Enregistrement...'
      : 'Saving...'
  : language === 'ar'
    ? 'حفظ التعديلات'
    : language === 'fr'
      ? 'Enregistrer les modifications'
      : 'Save changes'}
            </button>
          </form>

          {message && (
            <p style={{ marginTop: '15px' }}>{message}</p>
          )}
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #EAE3D8',
          borderRadius: '18px',
          padding: '10px 22px',
          marginTop: '20px'
        }}>
         {isTourist && (
  <button onClick={onMyBookings} style={menuStyle}>
    {language === 'ar'
      ? 'حجوزاتي ←'
      : language === 'fr'
        ? 'Mes réservations ←'
        : 'My bookings ←'}
  </button>
)}

{isHost && (
  <button onClick={onHostDashboard} style={menuStyle}>
    {language === 'ar'
      ? 'لوحة المضيف ←'
      : language === 'fr'
        ? 'Espace hôte ←'
        : 'Host dashboard ←'}
  </button>
)}

<button
  onClick={signOut}
  style={{
    ...menuStyle,
    color: '#823746',
    borderBottom: 'none'
  }}
>
  {language === 'ar'
    ? 'تسجيل الخروج'
    : language === 'fr'
      ? 'Déconnexion'
      : 'Log out'}
</button>
        </div>

        <p style={{
          textAlign: 'center',
          color: '#8B887F',
          marginTop: '25px',
          fontSize: '13px'
        }}>
          BNIN · ALGERIA
        </p>

      </div>
    </div>
  )
}

const passportStatStyle = {
  flex: '1',
  minWidth: '120px',
  background: 'rgba(255,255,255,.08)',
  borderRadius: '12px',
  padding: '15px',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  gap: '6px'
}

const menuStyle = {
  display: 'block',
  width: '100%',
  textAlign: 'right',
  padding: '19px 5px',
  background: 'transparent',
  border: 'none',
  borderBottom: '1px solid #EAE3D8',
  color: '#193D32',
  fontFamily: "'Tajawal', sans-serif",
  fontSize: '16px',
  cursor: 'pointer'
}

export default Profile

