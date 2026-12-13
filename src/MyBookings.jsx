
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'

function MyBookings({ onBack }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [ratings, setRatings] = useState({})
  const [comments, setComments] = useState({})
  const [submittingReview, setSubmittingReview] = useState(null)
  const [cancellingBooking, setCancellingBooking] = useState(null)
  const [cancellationRequests, setCancellationRequests] = useState([])
const [cancellationReasons, setCancellationReasons] = useState({})
const [submittingCancellation, setSubmittingCancellation] = useState(null)

  useEffect(() => {
    const loadBookings = async () => {
      setLoading(true)
      setMessage('')

      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        setMessage('يرجى تسجيل الدخول لعرض حجوزاتك.')
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          experience_id,
          booking_date,
          guests,
          total_price,
          status,
          created_at,
          experiences (
  title,
  wilaya,
  city,
  image_url,
  host_user_id
),
          reviews (
            id,
            rating,
            comment
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      
if (error) {
  setMessage('تعذر تحميل الحجوزات: ' + error.message)
} else {
  const hostIds = [
    ...new Set(
      (data || [])
        .map((booking) => booking.experiences?.host_user_id)
        .filter(Boolean)
    )
  ]

  let hosts = []

  if (hostIds.length > 0) {
    const { data: hostsData, error: hostsError } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', hostIds)

    if (hostsError) {
      console.error('Hosts loading error:', hostsError.message)
    } else {
      hosts = hostsData || []
    }
  }

  const bookingsWithHosts = (data || []).map((booking) => {
    const hostId = booking.experiences?.host_user_id

    return {
      ...booking,
      host: hosts.find((host) => host.id === hostId) || null
    }
  })

  setBookings(bookingsWithHosts)
}

const { data: requestsData, error: requestsError } = await supabase
  .from('booking_cancellation_requests')
  .select('id, booking_id, reason, status, admin_note, created_at')
  .eq('user_id', user.id)
  .order('created_at', { ascending: false })

if (requestsError) {
  console.error('Cancellation requests error:', requestsError.message)
} else {
  setCancellationRequests(requestsData || [])
}

setLoading(false)

    }

    loadBookings()
  }, [])

  const getStatus = (status) => {
    if (status === 'pending') return 'قيد الانتظار'
    if (status === 'confirmed') return 'مؤكد'
    if (status === 'completed') return 'مكتمل'
    if (status === 'rejected') return 'مرفوض'
    if (status === 'cancelled') return 'ملغى'
    return status
  }

  // إلغاء الحجز المعلّق
  const cancelBooking = async (booking) => {
    const confirmed = window.confirm(
      'هل أنت متأكدة من رغبتك في إلغاء هذا الحجز؟'
    )

    if (!confirmed) return

    setCancellingBooking(booking.id)
    setMessage('')

    const { error } = await supabase.rpc(
      'cancel_pending_booking',
      {
        p_booking_id: booking.id
      }
    )

    if (error) {
      console.error('Cancel booking error:', error.message)
      setMessage('تعذر إلغاء الحجز: ' + error.message)
    } else {
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id
            ? { ...item, status: 'cancelled' }
            : item
        )
      )

      setMessage('تم إلغاء الحجز بنجاح.')
    }

    setCancellingBooking(null)
  }

const submitCancellationRequest = async (booking) => {
  const reason = cancellationReasons[booking.id]?.trim() || ''

  if (reason.length < 5) {
    setMessage('يرجى كتابة سبب الإلغاء (5 أحرف على الأقل).')
    return
  }

  setSubmittingCancellation(booking.id)
  setMessage('')

  const { data: { user }, error: userError } =
    await supabase.auth.getUser()

  if (userError || !user) {
    setMessage('يرجى تسجيل الدخول أولاً.')
    setSubmittingCancellation(null)
    return
  }

  const { data, error } = await supabase
    .from('booking_cancellation_requests')
    .insert({
      booking_id: booking.id,
      user_id: user.id,
      reason
    })
    .select('id, booking_id, reason, status, admin_note, created_at')
    .single()

  if (error) {
    console.error('Cancellation request error:', error.message)

    if (error.code === '23505') {
      setMessage('لديك طلب إلغاء سابق قيد المراجعة لهذا الحجز.')
    } else {
      setMessage('تعذر إرسال طلب الإلغاء: ' + error.message)
    }
  } else {
    setCancellationRequests((prev) => [data, ...prev])
    setCancellationReasons((prev) => ({
      ...prev,
      [booking.id]: ''
    }))
    setMessage('تم إرسال طلب الإلغاء بنجاح، وهو الآن قيد المراجعة.')
  }

  setSubmittingCancellation(null)
}

  const submitReview = async (booking) => {
    const rating = ratings[booking.id]
    const comment = comments[booking.id] || ''

    if (!rating) {
      setMessage('يرجى اختيار عدد النجوم أولاً.')
      return
    }

    setSubmittingReview(booking.id)
    setMessage('')

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('يرجى تسجيل الدخول أولاً.')
      setSubmittingReview(null)
      return
    }

    const { data, error } = await supabase
      .from('reviews')
      .insert({
        booking_id: booking.id,
        experience_id: booking.experience_id,
        user_id: user.id,
        rating,
        comment: comment.trim() || null
      })
      .select('id, rating, comment')
      .single()

    if (error) {
      console.error('Review error:', error.message)
      setMessage('تعذر إرسال التقييم: ' + error.message)
    } else {
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id
            ? { ...item, reviews: [data] }
            : item
        )
      )

      setMessage('شكراً لك! تم إرسال تقييمك بنجاح.')
    }

    setSubmittingReview(null)
  }

  return (
    <div dir="rtl" style={{
      minHeight: '100vh',
      background: '#F5F0E6',
      padding: '40px 20px',
      fontFamily: "'Tajawal', sans-serif"
    }}>

      <button
        type="button"
        onClick={onBack}
        style={{
          background: '#823746',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          padding: '11px 22px',
          fontFamily: "'Tajawal', sans-serif",
          fontSize: '15px',
          cursor: 'pointer',
          marginBottom: '20px'
        }}
      >
        ← العودة إلى الصفحة الرئيسية
      </button>

      <div style={{
        maxWidth: '1000px',
        margin: 'auto'
      }}>

        <h1 style={{ color: '#193D32' }}>حجوزاتي</h1>

        <p style={{ color: '#777' }}>
          تابعي حالة تجاربك الغذائية المحجوزة.
        </p>

        {loading ? (
          <p>جارٍ تحميل حجوزاتك...</p>
        ) : message && bookings.length === 0 ? (
          <p>{message}</p>
        ) : bookings.length === 0 ? (
          <p>ليس لديك أي حجوزات حتى الآن.</p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginTop: '30px'
          }}>
            {bookings.map((booking) => {
              const existingReview = booking.reviews?.[0]

              return (
                <div
                  key={booking.id}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    padding: '25px',
                    border: '1px solid #EAE3D8',
                    boxShadow: '0 5px 20px rgba(25,61,50,0.04)'
                  }}
                >
                  <h3 style={{
                    color: '#193D32',
                    fontSize: '19px',
                    fontWeight: 700,
                    margin: '0 0 20px'
                  }}>
                    {booking.experiences?.title}
                  </h3>
<div style={{
  marginBottom: '15px',
  padding: '12px',
  background: '#F5F0E6',
  borderRadius: '10px',
  color: '#193D32',
  fontSize: '14px'
}}>
  <strong>المضيف:</strong>{' '}
  {booking.host?.full_name || 'معلومات المضيف غير متاحة'}
</div>
                  {booking.experiences?.image_url && (
                    <img
                      src={booking.experiences.image_url}
                      alt={booking.experiences.title}
                      style={{
                        width: '100%',
                        height: '160px',
                        objectFit: 'cover',
                        borderRadius: '12px',
                        marginBottom: '18px'
                      }}
                    />
                  )}

                  <div style={{
                    height: '1px',
                    background: '#EAE3D8',
                    marginBottom: '20px'
                  }} />

                  {[
                    {
                      label: 'الموقع',
                      value: `${booking.experiences?.wilaya || ''} - ${booking.experiences?.city || ''}`
                    },
                    {
                      label: 'تاريخ التجربة',
                      value: booking.booking_date
                    },
                    {
                      label: 'عدد الضيوف',
                      value: `${booking.guests} أشخاص`
                    },
                    {
                      label: 'المبلغ الإجمالي',
                      value: `${Number(booking.total_price).toLocaleString('en-US')} دج`
                    }
                  ].map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        marginBottom: '17px'
                      }}
                    >
                      <span style={{
                        color: '#8A8178',
                        fontSize: '14px'
                      }}>
                        {item.label}
                      </span>

                      <strong style={{
                        color: item.label === 'المبلغ الإجمالي'
                          ? '#823746'
                          : '#193D32',
                        fontSize: '15px'
                      }}>
                        {item.value}
                      </strong>
                    </div>
                  ))}

                  <div style={{
                    borderTop: '1px solid #EAE3D8',
                    paddingTop: '17px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <span style={{
                      color: '#777',
                      fontSize: '14px'
                    }}>
                      حالة الحجز
                    </span>

                    <span style={{
                      background: booking.status === 'confirmed'
                        ? '#EAF2EC'
                        : booking.status === 'completed'
                        ? '#E8F0EB'
                        : booking.status === 'rejected'
                        ? '#F8EDEE'
                        : booking.status === 'cancelled'
                        ? '#EEEEEE'
                        : '#F6F0E2',
                      color: booking.status === 'confirmed'
                        ? '#24734B'
                        : booking.status === 'completed'
                        ? '#193D32'
                        : booking.status === 'rejected'
                        ? '#A33B45'
                        : booking.status === 'cancelled'
                        ? '#777777'
                        : '#9A752E',
                      padding: '7px 16px',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: 700
                    }}>
                      {getStatus(booking.status)}
                    </span>
                  </div>

{/* طلب إلغاء الحجز المؤكد */}
{booking.status === 'confirmed' && (() => {
  const cancellationRequest = cancellationRequests.find(
    (request) => request.booking_id === booking.id
  )

  return (
    <div style={{
      marginTop: '18px',
      padding: '17px',
      background: '#F5F0E6',
      borderRadius: '12px'
    }}>
      {cancellationRequest ? (
        <>
          <h4 style={{
            color: '#193D32',
            margin: '0 0 12px'
          }}>
            طلب إلغاء الحجز
          </h4>

          <p style={{
            color: '#777',
            fontSize: '14px'
          }}>
            حالة الطلب:
            {' '}
            <strong style={{
              color: cancellationRequest.status === 'approved'
                ? '#24734B'
                : cancellationRequest.status === 'rejected'
                ? '#A33B45'
                : '#9A752E'
            }}>
              {cancellationRequest.status === 'pending'
                ? 'قيد المراجعة'
                : cancellationRequest.status === 'approved'
                ? 'تمت الموافقة'
                : 'تم رفض الطلب'}
            </strong>
          </p>

          {cancellationRequest.admin_note && (
            <p style={{
              color: '#555F57',
              fontSize: '14px',
              lineHeight: '1.8'
            }}>
              ملاحظة الإدارة: {cancellationRequest.admin_note}
            </p>
          )}
        </>
      ) : (
        <>
          <h4 style={{
            color: '#193D32',
            margin: '0 0 10px'
          }}>
            هل تريدين إلغاء هذا الحجز؟
          </h4>

          <p style={{
            color: '#777',
            fontSize: '14px',
            lineHeight: '1.7'
          }}>
            يمكنك إرسال طلب للإدارة لمراجعته قبل اتخاذ قرار الإلغاء.
          </p>

          <textarea
            value={cancellationReasons[booking.id] || ''}
            onChange={(e) =>
              setCancellationReasons((prev) => ({
                ...prev,
                [booking.id]: e.target.value
              }))
            }
            placeholder="اكتبي سبب طلب الإلغاء..."
            maxLength={1000}
            rows={3}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '12px',
              border: '1px solid #E0D8CA',
              borderRadius: '9px',
              fontFamily: 'inherit',
              fontSize: '14px',
              resize: 'vertical'
            }}
          />

          <button
            type="button"
            disabled={submittingCancellation === booking.id}
            onClick={() => submitCancellationRequest(booking)}
            style={{
              width: '100%',
              marginTop: '12px',
              padding: '12px',
              background: '#823746',
              color: '#fff',
              border: 'none',
              borderRadius: '9px',
              fontFamily: 'inherit',
              fontSize: '15px',
              fontWeight: 700,
              cursor: submittingCancellation === booking.id
                ? 'wait'
                : 'pointer',
              opacity: submittingCancellation === booking.id
                ? 0.6
                : 1
            }}
          >
            {submittingCancellation === booking.id
              ? 'جارٍ إرسال الطلب...'
              : 'إرسال طلب إلغاء الحجز'}
          </button>
        </>
      )}
    </div>
  )
})()}


                  {/* زر إلغاء الحجز: يظهر فقط للحجز المعلّق */}
                  {booking.status === 'pending' && (
                    <button
                      type="button"
                      disabled={cancellingBooking === booking.id}
                      onClick={() => cancelBooking(booking)}
                      style={{
                        width: '100%',
                        marginTop: '18px',
                        padding: '12px',
                        background: '#823746',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '9px',
                        fontFamily: 'inherit',
                        fontSize: '15px',
                        fontWeight: 700,
                        cursor: cancellingBooking === booking.id
                          ? 'wait'
                          : 'pointer',
                        opacity: cancellingBooking === booking.id
                          ? 0.6
                          : 1
                      }}
                    >
                      {cancellingBooking === booking.id
                        ? 'جارٍ إلغاء الحجز...'
                        : 'إلغاء الحجز'}
                    </button>
                  )}

                  {booking.status === 'completed' && (
                    <div style={{
                      marginTop: '20px',
                      padding: '17px',
                      background: '#F5F0E6',
                      borderRadius: '12px'
                    }}>
                      {existingReview ? (
                        <>
                          <h4 style={{
                            color: '#193D32',
                            margin: '0 0 10px'
                          }}>
                            تقييمك للتجربة
                          </h4>

                          <p style={{
                            color: '#B18432',
                            fontSize: '22px',
                            margin: '0 0 8px'
                          }}>
                            {'★'.repeat(existingReview.rating)}
                            {'☆'.repeat(5 - existingReview.rating)}
                          </p>

                          {existingReview.comment && (
                            <p style={{
                              color: '#555F57',
                              lineHeight: '1.8',
                              margin: 0
                            }}>
                              {existingReview.comment}
                            </p>
                          )}
                        </>
                      ) : (
                        <>
                          <h4 style={{
                            color: '#193D32',
                            margin: '0 0 10px'
                          }}>
                            قيّم تجربتك
                          </h4>

                          <p style={{
                            color: '#777',
                            fontSize: '14px'
                          }}>
                            كيف كانت تجربتك مع BNIN؟
                          </p>

                          <div style={{
                            display: 'flex',
                            gap: '7px',
                            direction: 'ltr',
                            justifyContent: 'flex-start',
                            margin: '15px 0'
                          }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setRatings((prev) => ({
                                    ...prev,
                                    [booking.id]: star
                                  }))
                                }
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  cursor: 'pointer',
                                  fontSize: '30px',
                                  color: star <= (ratings[booking.id] || 0)
                                    ? '#B18432'
                                    : '#CFC8BA',
                                  padding: 0
                                }}
                              >
                                ★
                              </button>
                            ))}
                          </div>

                          <textarea
                            value={comments[booking.id] || ''}
                            onChange={(e) =>
                              setComments((prev) => ({
                                ...prev,
                                [booking.id]: e.target.value
                              }))
                            }
                            placeholder="اكتبي رأيك عن التجربة (اختياري)..."
                            maxLength={1000}
                            rows={3}
                            style={{
                              width: '100%',
                              boxSizing: 'border-box',
                              padding: '12px',
                              border: '1px solid #E0D8CA',
                              borderRadius: '9px',
                              fontFamily: 'inherit',
                              fontSize: '14px',
                              resize: 'vertical',
                              outlineColor: '#193D32'
                            }}
                          />

                          <button
                            type="button"
                            disabled={submittingReview === booking.id}
                            onClick={() => submitReview(booking)}
                            style={{
                              width: '100%',
                              marginTop: '12px',
                              padding: '12px',
                              background: '#193D32',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '9px',
                              fontFamily: 'inherit',
                              fontSize: '15px',
                              fontWeight: 700,
                              cursor: submittingReview === booking.id
                                ? 'wait'
                                : 'pointer',
                              opacity: submittingReview === booking.id
                                ? 0.6
                                : 1
                            }}
                          >
                            {submittingReview === booking.id
                              ? 'جارٍ إرسال التقييم...'
                              : 'إرسال التقييم'}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {message && bookings.length > 0 && (
          <p style={{
            marginTop: '20px',
            padding: '12px',
            background: '#E8F0EB',
            color: '#193D32',
            borderRadius: '8px'
          }}>
            {message}
          </p>
        )}
      </div>
    </div>
  )
}

export default MyBookings

