
import { useState } from 'react'
import { supabase } from './supabaseClient'

function BookingForm({ experience, onBack, onSuccess }) {
  const [date, setDate] = useState('')
  const [guests, setGuests] = useState(1)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const totalPrice = Number(experience.price) * Number(guests)

  const handleBooking = async (event) => {
    event.preventDefault()
    setMessage('')

    if (!date) {
      setMessage('يرجى اختيار تاريخ التجربة.')
      return
    }

    if (guests < 1 || guests > experience.max_guests) {
      setMessage('عدد الضيوف غير مسموح به.')
      return
    }

    setLoading(true)

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('يرجى تسجيل الدخول قبل الحجز.')
      setLoading(false)
      return
    }

    const { error } = await supabase
      .from('bookings')
      .insert({
        experience_id: experience.id,
        user_id: user.id,
        booking_date: date,
        guests: Number(guests),
        total_price: totalPrice
      })

    setLoading(false)

    if (error) {
      console.error('Booking error:', error.message)
      setMessage('تعذر إرسال الحجز. يرجى المحاولة مرة أخرى.')
      return
    }

    setMessage('تم إرسال طلب الحجز بنجاح! وهو الآن قيد المراجعة.')

    if (onSuccess) {
      onSuccess()
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#F5F0E6',
      direction: 'rtl',
      fontFamily: "'Tajawal', sans-serif",
      padding: '40px 20px',
      color: '#26352E'
    }}>

      <div style={{
        maxWidth: '600px',
        margin: 'auto',
        background: '#FFFFFF',
        padding: '35px',
        borderRadius: '18px',
        boxShadow: '0 8px 35px rgba(25,61,50,0.08)'
      }}>

        <button
          type="button"
          onClick={onBack}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#193D32',
            fontSize: '15px',
            cursor: 'pointer',
            fontFamily: 'inherit'
          }}
        >
          → العودة إلى تفاصيل التجربة
        </button>

        <h1 style={{
          color: '#193D32',
          fontSize: '27px',
          marginTop: '25px'
        }}>
          احجز تجربتك الغذائية
        </h1>

        <p style={{ color: '#858B84', lineHeight: '1.8' }}>
          {experience.title}
        </p>

        <form onSubmit={handleBooking}>

          <label style={{ display: 'block', marginBottom: '10px', fontWeight: 700 }}>
            تاريخ التجربة
          </label>

          <input
            type="date"
            value={date}
            min={new Date().toLocaleDateString('en-CA')}
            onChange={(event) => setDate(event.target.value)}
            required
            style={{
              width: '100%',
              padding: '13px',
              border: '1px solid #E9E5DC',
              borderRadius: '9px',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              marginBottom: '22px'
            }}
          />

          <label style={{ display: 'block', marginBottom: '10px', fontWeight: 700 }}>
            عدد الأشخاص
          </label>

          <input
            type="number"
            min="1"
            max={experience.max_guests}
            value={guests}
            onChange={(event) => setGuests(event.target.value)}
            required
            style={{
              width: '100%',
              padding: '13px',
              border: '1px solid #E9E5DC',
              borderRadius: '9px',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              marginBottom: '25px'
            }}
          />

          <div style={{
            background: '#F5F0E6',
            padding: '20px',
            borderRadius: '10px',
            marginBottom: '22px'
          }}>
            <p style={{ margin: '0 0 10px', color: '#858B84' }}>
              سعر الشخص: {Number(experience.price).toLocaleString('en-US')} دج
            </p>

            <strong style={{ color: '#193D32', fontSize: '22px' }}>
              الإجمالي: {totalPrice.toLocaleString('en-US')} دج
            </strong>
          </div>

          {message && (
            <p style={{
              color: message.includes('بنجاح') ? '#28734B' : '#A33D43',
              lineHeight: '1.8'
            }}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              background: '#193D32',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              fontSize: '17px',
              fontWeight: 700,
              cursor: loading ? 'wait' : 'pointer',
              fontFamily: 'inherit'
            }}
          >
            {loading ? 'جارٍ إرسال الحجز...' : 'تأكيد طلب الحجز'}
          </button>

        </form>
      </div>
    </div>
  )
}

export default BookingForm
