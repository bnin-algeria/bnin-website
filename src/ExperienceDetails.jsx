
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import { useLanguage } from './LanguageContext'

function ExperienceDetails({ experience, onBack, onBook }) {
  const { language, direction } = useLanguage()

  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [reviewsError, setReviewsError] = useState('')
  const [hostName, setHostName] = useState('')
const [hostLoading, setHostLoading] = useState(true)
  const isArabic = language === 'ar'
  const isFrench = language === 'fr'

  const text = {
    host: isArabic ? 'المضيف'
  : isFrench ? 'Votre hôte'
  : 'Your host',

hostUnavailable: isArabic ? 'معلومات المضيف غير متاحة'
  : isFrench ? 'Informations sur l’hôte non disponibles'
  : 'Host information unavailable',
    back: isArabic ? 'العودة إلى التجارب'
      : isFrench ? 'Retour aux expériences'
      : 'Back to experiences',

    meal: isArabic ? 'وجبة تقليدية'
      : isFrench ? 'Repas traditionnel'
      : 'Traditional meal',

    workshop: isArabic ? 'ورشة طبخ'
      : isFrench ? 'Atelier de cuisine'
      : 'Cooking workshop',

    tasting: isArabic ? 'تجربة تذوق'
      : isFrench ? 'Expérience de dégustation'
      : 'Tasting experience',

    price: isArabic ? 'السعر'
      : isFrench ? 'Prix'
      : 'Price',

    duration: isArabic ? 'المدة'
      : isFrench ? 'Durée'
      : 'Duration',

    minutes: isArabic ? 'دقيقة'
      : isFrench ? 'minutes'
      : 'minutes',

    guests: isArabic ? 'العدد الأقصى للضيوف'
      : isFrench ? 'Nombre maximum de participants'
      : 'Maximum number of guests',

    people: isArabic ? 'أشخاص'
      : isFrench ? 'personnes'
      : 'people',

    about: isArabic ? 'عن التجربة'
      : isFrench ? 'À propos de cette expérience'
      : 'About this experience',

    book: isArabic ? 'احجز هذه التجربة'
      : isFrench ? 'Réserver cette expérience'
      : 'Book this experience',

    reviews: isArabic ? 'آراء السياح وتقييماتهم'
      : isFrench ? 'Avis et évaluations des voyageurs'
      : 'Travelers’ reviews and ratings',

    loading: isArabic ? 'جارٍ تحميل التقييمات...'
      : isFrench ? 'Chargement des avis...'
      : 'Loading reviews...',

    noReviews: isArabic
      ? 'لا توجد تقييمات لهذه التجربة حتى الآن. كوني أول من يشارك رأيه بعد تجربتها!'
      : isFrench
        ? 'Aucun avis pour cette expérience pour le moment. Soyez le premier à partager votre avis !'
        : 'No reviews for this experience yet. Be the first to share your opinion!',

    rating: isArabic ? 'تقييم'
      : isFrench ? 'avis'
      : 'reviews',

    noComment: isArabic ? 'لم يضف السائح تعليقاً.'
      : isFrench ? 'Le voyageur n’a pas ajouté de commentaire.'
      : 'The traveler did not add a comment.',

    dz: isArabic ? 'دج' : 'DZD',

    error: isArabic ? 'تعذر تحميل التقييمات: '
      : isFrench ? 'Impossible de charger les avis : '
      : 'Unable to load reviews: '
  }

  // اختيار العنوان حسب اللغة
  const translatedTitle =
    language === 'ar'
      ? (experience?.title_ar || experience?.title)
      : language === 'fr'
        ? (experience?.title_fr || experience?.title)
        : (experience?.title_en || experience?.title)

  // اختيار الوصف حسب اللغة
  const translatedDescription =
    language === 'ar'
      ? (experience?.description_ar || experience?.description)
      : language === 'fr'
        ? (experience?.description_fr || experience?.description)
        : (experience?.description_en || experience?.description)

  useEffect(() => {
    const loadReviews = async () => {
      if (!experience?.id) {
        setReviewsLoading(false)
        return
      }

      setReviewsLoading(true)
      setReviewsError('')

      const { data, error } = await supabase
        .from('reviews')
        .select('id, rating, comment, created_at')
        .eq('experience_id', experience.id)
        .order('created_at', { ascending: false })

      if (error) {
        setReviewsError(text.error + error.message)
      } else {
        setReviews(data || [])
      }

      setReviewsLoading(false)
    }

    loadReviews()
  }, [experience?.id])
  useEffect(() => {
  const loadHost = async () => {
    setHostName('')
    setHostLoading(true)

    if (!experience?.host_user_id) {
      setHostName('لم يصل معرّف المضيف إلى الصفحة')
      setHostLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', experience.host_user_id)
      .maybeSingle()

    if (error) {
      setHostName('خطأ في قراءة بيانات المضيف: ' + error.message)
    } else if (!data) {
      setHostName('لم يتم العثور على سجل المضيف')
    } else {
      setHostName(data.full_name || 'الاسم فارغ')
    }

    setHostLoading(false)
  }

  loadHost()
}, [experience?.host_user_id])
  if (!experience) {
    return null
  }

  const typeLabel =
    experience.experience_type === 'meal'
      ? text.meal
      : experience.experience_type === 'workshop'
        ? text.workshop
        : text.tasting

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0

  return (
    <div
      dir={direction}
      style={{
        minHeight: '100vh',
        background: '#F5F0E6',
        direction,
        fontFamily: "'Tajawal', sans-serif",
        padding: '35px 6%',
        color: '#26352E',
        textAlign: 'start'
      }}
    >

      <button
        onClick={onBack}
        style={{
          border: 'none',
          background: 'transparent',
          color: '#193D32',
          fontSize: '16px',
          fontWeight: 700,
          cursor: 'pointer',
          marginBottom: '25px',
          fontFamily: 'inherit'
        }}
      >
        {direction === 'rtl' ? '→' : '←'} {text.back}
      </button>

      <div style={{
        maxWidth: '1000px',
        margin: 'auto',
        background: '#FFFFFF',
        borderRadius: '18px',
        overflow: 'hidden',
        boxShadow: '0 8px 35px rgba(25,61,50,0.08)'
      }}>

        {experience.image_url ? (
          <img
            src={experience.image_url}
            alt={translatedTitle}
            style={{
              width: '100%',
              height: '380px',
              objectFit: 'cover',
              display: 'block'
            }}
          />
        ) : (
          <div style={{
            height: '220px',
            background: '#193D32',
            color: '#F4EBDD',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '38px',
            fontWeight: 800,
            letterSpacing: '5px'
          }}>
            BNIN
          </div>
        )}

        <div style={{ padding: '35px' }}>

          <span style={{
            background: '#E8F0EB',
            color: '#193D32',
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 700
          }}>
            {typeLabel}
          </span>

          <h1 style={{
            fontSize: '32px',
            color: '#193D32',
            margin: '22px 0 12px',
            fontWeight: 800
          }}>
            {translatedTitle}
          </h1>

          <p style={{
            color: '#858B84',
            fontSize: '16px',
            marginBottom: '25px'
          }}>
            ⌖ {experience.wilaya} - {experience.city}
          </p>
          <div style={{
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  background: '#F5F0E6',
  padding: '15px 18px',
  borderRadius: '12px',
  marginBottom: '25px'
}}>
  <div style={{
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    background: '#193D32',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px'
  }}>
    ♡
  </div>

  <div>
    <div style={{
      color: '#858B84',
      fontSize: '13px',
      marginBottom: '4px'
    }}>
      {text.host}
    </div>

    <strong style={{
      color: '#193D32',
      fontSize: '16px'
    }}>
      {hostLoading
        ? '...'
        : hostName || text.hostUnavailable}
    </strong>
  </div>
</div>

          <div style={{
            borderTop: '1px solid #E9E5DC',
            borderBottom: '1px solid #E9E5DC',
            padding: '22px 0',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '20px'
          }}>

            <div>
              <p style={{ color: '#858B84', margin: '0 0 8px' }}>
                {text.price}
              </p>
              <strong style={{ fontSize: '20px', color: '#193D32' }}>
                {Number(experience.price).toLocaleString(
                  language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US'
                )} {text.dz}
              </strong>
            </div>

            <div>
              <p style={{ color: '#858B84', margin: '0 0 8px' }}>
                {text.duration}
              </p>
              <strong style={{ fontSize: '20px', color: '#193D32' }}>
                {experience.duration_minutes} {text.minutes}
              </strong>
            </div>

            <div>
              <p style={{ color: '#858B84', margin: '0 0 8px' }}>
                {text.guests}
              </p>
              <strong style={{ fontSize: '20px', color: '#193D32' }}>
                {experience.max_guests} {text.people}
              </strong>
            </div>

          </div>

          <h2 style={{
            color: '#193D32',
            fontSize: '22px',
            marginTop: '30px'
          }}>
            {text.about}
          </h2>

          <p style={{
            fontSize: '16px',
            lineHeight: '2',
            color: '#555F57',
            whiteSpace: 'pre-wrap'
          }}>
            {translatedDescription}
          </p>

          
          {onBook && (
            <button
              onClick={() => onBook(experience)}
              style={{
                marginTop: '25px',
                width: '100%',
                padding: '16px',
                background: '#193D32',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                fontSize: '17px',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit'
              }}
            >
              {text.book}
            </button>
          )}

          {/* Reviews section */}


          {/* Reviews section */}

          <div style={{
            marginTop: '45px',
            borderTop: '1px solid #E9E5DC',
            paddingTop: '30px'
          }}>

            <h2 style={{
              color: '#193D32',
              fontSize: '24px',
              marginBottom: '18px'
            }}>
              {text.reviews}
            </h2>

            {reviewsLoading ? (
              <p style={{ color: '#777' }}>
                {text.loading}
              </p>
            ) : reviewsError ? (
              <p style={{ color: '#A33B45' }}>
                {reviewsError}
              </p>
            ) : reviews.length === 0 ? (
              <p style={{
                color: '#777',
                background: '#F5F0E6',
                padding: '18px',
                borderRadius: '10px'
              }}>
                {text.noReviews}
              </p>
            ) : (
              <>

                <div style={{
                  background: '#F5F0E6',
                  padding: '20px',
                  borderRadius: '12px',
                  marginBottom: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px',
                  flexWrap: 'wrap'
                }}>

                  <strong style={{
                    fontSize: '34px',
                    color: '#193D32'
                  }}>
                    {averageRating.toFixed(1)}
                  </strong>

                  <div>
                    <div style={{
                      color: '#B18432',
                      fontSize: '23px',
                      letterSpacing: '2px'
                    }}>
                      {'★'.repeat(Math.round(averageRating))}
                      {'☆'.repeat(5 - Math.round(averageRating))}
                    </div>

                    <p style={{
                      color: '#777',
                      margin: '4px 0 0',
                      fontSize: '14px'
                    }}>
                      {reviews.length} {text.rating}
                    </p>
                  </div>

                </div>

                <div style={{
                  display: 'grid',
                  gap: '15px'
                }}>

                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      style={{
                        border: '1px solid #E9E5DC',
                        borderRadius: '12px',
                        padding: '20px'
                      }}
                    >

                      <div style={{
                        color: '#B18432',
                        fontSize: '22px',
                        letterSpacing: '2px'
                      }}>
                        {'★'.repeat(review.rating)}
                        {'☆'.repeat(5 - review.rating)}
                      </div>

                      {review.comment ? (
                        <p style={{
                          color: '#555F57',
                          fontSize: '15px',
                          lineHeight: '1.9',
                          margin: '12px 0 0',
                          whiteSpace: 'pre-wrap'
                        }}>
                          {review.comment}
                        </p>
                      ) : (
                        <p style={{
                          color: '#999',
                          fontSize: '14px',
                          margin: '10px 0 0'
                        }}>
                          {text.noComment}
                        </p>
                      )}

                    </div>
                  ))}

                </div>

              </>
            )}

          </div>

        </div>
      </div>
    </div>
  )
}

export default ExperienceDetails

