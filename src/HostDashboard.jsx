
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import AddExperience from './AddExperience'

function HostDashboard() {
  const [host, setHost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [showAddExperience, setShowAddExperience] = useState(false)
  const [editingExperience, setEditingExperience] = useState(null)
  const [bookings, setBookings] = useState([])
  const [experiences, setExperiences] = useState([])
  const [bookingsLoading, setBookingsLoading] = useState(true)

  useEffect(() => {
    const loadHost = async () => {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        setMessage('يرجى تسجيل الدخول أولاً.')
        setLoading(false)
        setBookingsLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('host_applications')
        .select(`
          id,
          user_id,
          host_type,
          wilaya,
          city,
          experience_title,
          status
        `)
        .eq('user_id', user.id)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(1)

      if (error) {
        setMessage('تعذر تحميل بيانات المضيف: ' + error.message)
      } else if (!data || data.length === 0) {
        setMessage('ليس لديك طلب مضيف مقبول.')
      } else {
        setHost(data[0])

        const { data: experiencesData, error: experiencesError } =
          await supabase
            .from('experiences')
            .select('*')
            .eq('host_user_id', user.id)
            .order('created_at', { ascending: false })

        if (experiencesError) {
          setMessage('تعذر تحميل تجاربك: ' + experiencesError.message)
        } else {
          setExperiences(experiencesData || [])
        }

        const { data: bookingData, error: bookingError } =
          await supabase
            .from('bookings')
            .select(`
              id,
              booking_date,
              guests,
              total_price,
              status,
              experiences!inner (
                title,
                wilaya,
                city,
                host_user_id
              )
            `)
            .eq('experiences.host_user_id', user.id)
            .order('created_at', { ascending: false })

        if (bookingError) {
          setMessage('تعذر تحميل الحجوزات: ' + bookingError.message)
        } else {
          setBookings(bookingData || [])
        }
      }

      setBookingsLoading(false)
      setLoading(false)
    }

    loadHost()
  }, [])

  const updateBookingStatus = async (bookingId, newStatus) => {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status: newStatus })
      .eq('id', bookingId)
      .eq('status', 'pending')
      .select('id')

    if (error) {
      setMessage('تعذر تحديث حالة الحجز: ' + error.message)
      return
    }

    if (!data || data.length === 0) {
      setMessage('لم يتم تحديث الحجز. ربما تغيرت حالته بالفعل.')
      return
    }

    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === bookingId
          ? { ...booking, status: newStatus }
          : booking
      )
    )

    setMessage(
      newStatus === 'confirmed'
        ? 'تم قبول الحجز بنجاح.'
        : 'تم رفض الحجز.'
    )
  }

  const toggleExperienceStatus = async (experience) => {
    if (experience.is_archived) {
      setMessage('لا يمكن تفعيل تجربة مؤرشفة. استعدها أولاً.')
      return
    }

    const newStatus = !experience.is_active

    const { error } = await supabase
      .from('experiences')
      .update({ is_active: newStatus })
      .eq('id', experience.id)
      .eq('host_user_id', host.user_id)
      .eq('is_archived', false)

    if (error) {
      setMessage('تعذر تغيير حالة التجربة: ' + error.message)
      return
    }

    setExperiences((prev) =>
      prev.map((item) =>
        item.id === experience.id
          ? { ...item, is_active: newStatus }
          : item
      )
    )

    setMessage(
      newStatus
        ? 'تمت إعادة تفعيل التجربة بنجاح.'
        : 'تم إيقاف التجربة مؤقتاً.'
    )
  }

  // أرشفة التجربة مع الاحتفاظ بجميع بياناتها
  const archiveExperience = async (experience) => {
    const confirmed = window.confirm(
      `هل تريدين أرشفة تجربة "${experience.title}"؟\n\nستختفي من قائمة التجارب المتاحة للسياح، لكن ستبقى بياناتها وحجوزاتها وتقييماتها محفوظة.`
    )

    if (!confirmed) return

    const { data, error } = await supabase
      .from('experiences')
      .update({
        is_archived: true,
        archived_at: new Date().toISOString(),
        is_active: false
      })
      .eq('id', experience.id)
      .eq('host_user_id', host.user_id)
      .eq('is_archived', false)
      .select('id')

    if (error) {
      setMessage('تعذرت أرشفة التجربة: ' + error.message)
      return
    }

    if (!data || data.length === 0) {
      setMessage('لم تتم الأرشفة. ربما تغيرت حالة التجربة.')
      return
    }

    setExperiences((prev) =>
      prev.map((item) =>
        item.id === experience.id
          ? {
              ...item,
              is_archived: true,
              archived_at: new Date().toISOString(),
              is_active: false
            }
          : item
      )
    )

    setMessage('تمت أرشفة التجربة بنجاح. جميع بياناتها محفوظة.')
  }

  // استعادة التجربة دون نشرها تلقائياً
  const restoreExperience = async (experience) => {
    const confirmed = window.confirm(
      `هل تريدين استعادة تجربة "${experience.title}"؟\n\nستعود إلى قائمة تجاربك، لكنها ستبقى متوقفة حتى تعيدي تفعيلها.`
    )

    if (!confirmed) return

    const { data, error } = await supabase
      .from('experiences')
      .update({
        is_archived: false,
        archived_at: null,
        is_active: false
      })
      .eq('id', experience.id)
      .eq('host_user_id', host.user_id)
      .eq('is_archived', true)
      .select('id')

    if (error) {
      setMessage('تعذرت استعادة التجربة: ' + error.message)
      return
    }

    if (!data || data.length === 0) {
      setMessage('لم تتم الاستعادة. ربما تغيرت حالة التجربة.')
      return
    }

    setExperiences((prev) =>
      prev.map((item) =>
        item.id === experience.id
          ? {
              ...item,
              is_archived: false,
              archived_at: null,
              is_active: false
            }
          : item
      )
    )

    setMessage('تمت استعادة التجربة. يمكنك إعادة تفعيلها عند الحاجة.')
  }

  const completeBooking = async (bookingId) => {
    const { error } = await supabase.rpc('complete_booking', {
      p_booking_id: bookingId
    })

    if (error) {
      setMessage('تعذر إتمام الحجز: ' + error.message)
      return
    }

    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === bookingId
          ? { ...booking, status: 'completed' }
          : booking
      )
    )

    setMessage('تم تأكيد اكتمال التجربة بنجاح.')
  }

  if (loading) {
    return <div dir="rtl">جارٍ تحميل لوحة المضيف...</div>
  }

  if (!host) {
    return (
      <div dir="rtl">
        <h2>لوحة المضيف</h2>
        <p>{message}</p>
      </div>
    )
  }

  if (showAddExperience) {
    return (
      <AddExperience
        experience={editingExperience}
        onBack={() => {
          setShowAddExperience(false)
          setEditingExperience(null)
          window.location.reload()
        }}
      />
    )
  }

  const today = new Date()
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  const activeExperiences = experiences.filter(
    (experience) => !experience.is_archived
  )

  const archivedExperiences = experiences.filter(
    (experience) => experience.is_archived
  )

  // الإحصائيات
  const totalExperiences = activeExperiences.length
  const totalBookings = bookings.length

  const completedBookings = bookings.filter(
    (booking) => booking.status === 'completed'
  )

  const completedBookingsCount = completedBookings.length

  const completedRevenue = completedBookings.reduce(
    (total, booking) => total + Number(booking.total_price || 0),
    0
  )

  const bninCommission = completedRevenue * 0.10
  const hostEarnings = completedRevenue - bninCommission

  const experienceCardStyle = {
    background: '#fff',
    border: '1px solid #E5DED2',
    borderRadius: '14px',
    padding: '20px'
  }

  const actionButtonStyle = {
    width: '100%',
    marginTop: '10px',
    padding: '11px',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px'
  }

  return (
    <div dir="rtl" style={{ padding: '30px' }}>

      <button
        onClick={() => window.location.reload()}
        style={{
          background: '#823746',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          padding: '11px 22px',
          fontFamily: "'Tajawal', sans-serif",
          fontSize: '15px',
          cursor: 'pointer',
          marginBottom: '25px'
        }}
      >
        ← العودة إلى الصفحة الرئيسية
      </button>

      <h1>مرحباً بك في مجتمع BNIN</h1>

      {/* إحصائيات المضيف */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '18px',
        marginTop: '25px',
        marginBottom: '30px'
      }}>

        <div style={statCardStyle}>
          <p style={statLabelStyle}>تجاربي الغذائية</p>
          <h2 style={statValueStyle}>{totalExperiences}</h2>
        </div>

        <div style={statCardStyle}>
          <p style={statLabelStyle}>التجارب المؤرشفة</p>
          <h2 style={statValueStyle}>{archivedExperiences.length}</h2>
        </div>

        <div style={statCardStyle}>
          <p style={statLabelStyle}>إجمالي الحجوزات</p>
          <h2 style={statValueStyle}>{totalBookings}</h2>
        </div>

        <div style={statCardStyle}>
          <p style={statLabelStyle}>الحجوزات المكتملة</p>
          <h2 style={statValueStyle}>{completedBookingsCount}</h2>
        </div>

        <div style={statCardStyle}>
          <p style={statLabelStyle}>قيمة الحجوزات المكتملة</p>
          <h2 style={statValueStyle}>
            {completedRevenue.toLocaleString('fr-FR')} دج
          </h2>
        </div>

        <div style={statCardStyle}>
          <p style={statLabelStyle}>عمولة BNIN التقديرية (10%)</p>
          <h2 style={statValueStyle}>
            {bninCommission.toLocaleString('fr-FR')} دج
          </h2>
        </div>

        <div style={statCardStyle}>
          <p style={statLabelStyle}>مستحقات المضيف التقديرية</p>
          <h2 style={statValueStyle}>
            {hostEarnings.toLocaleString('fr-FR')} دج
          </h2>
        </div>
      </div>

      <p>يسعدنا انضمامك إلى مضيفينا.</p>

      <div style={{
        border: '1px solid #ddd',
        borderRadius: '12px',
        padding: '20px',
        marginTop: '20px'
      }}>
        <h2>معلومات المضيف</h2>
        <p><strong>نوع المضيف:</strong> {host.host_type}</p>
        <p><strong>الولاية:</strong> {host.wilaya}</p>
        <p><strong>البلدية:</strong> {host.city}</p>
        <p><strong>التجربة:</strong> {host.experience_title}</p>
        <p><strong>حالة الحساب:</strong> مقبول</p>
      </div>

      <h2 style={{ marginTop: '30px' }}>
        إدارة تجاربك الغذائية
      </h2>

      <button
        onClick={() => setShowAddExperience(true)}
        style={{
          padding: '12px 20px',
          background: '#244b36',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer'
        }}
      >
        إضافة تجربة جديدة +
      </button>

      {/* التجارب غير المؤرشفة */}
      <div style={{ marginTop: '35px' }}>
        <h2>تجاربي الغذائية</h2>
        <p>متابعة التجارب التي أضفتها وحالة مراجعتها.</p>

        {activeExperiences.length === 0 ? (
          <p>لا توجد تجارب حالياً في هذه القائمة.</p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '18px',
            marginTop: '20px'
          }}>
            {activeExperiences.map((experience) => (
              <div key={experience.id} style={experienceCardStyle}>
                <h3>{experience.title}</h3>

                <p>📍 {experience.wilaya} - {experience.city}</p>
                <p>💰 السعر: {experience.price} دج</p>

                <p>
                  حالة التجربة:
                  {experience.status === 'approved'
                    ? ' مقبولة ومنشورة'
                    : experience.status === 'pending'
                    ? ' قيد المراجعة'
                    : experience.status === 'rejected'
                    ? ' مرفوضة'
                    : experience.status}
                </p>

                <p>
                  حالة العرض:
                  {experience.is_active
                    ? ' مفعّلة ومتاحة للسياح'
                    : ' متوقفة مؤقتاً'}
                </p>

                <button
                  onClick={() => {
                    setEditingExperience(experience)
                    setShowAddExperience(true)
                  }}
                  style={{
                    ...actionButtonStyle,
                    background: '#244b36'
                  }}
                >
                  تعديل التجربة
                </button>

                <button
                  onClick={() => toggleExperienceStatus(experience)}
                  disabled={experience.status !== 'approved'}
                  style={{
                    ...actionButtonStyle,
                    background: experience.is_active ? '#823746' : '#244b36',
                    opacity: experience.status !== 'approved' ? 0.5 : 1,
                    cursor: experience.status !== 'approved' ? 'not-allowed' : 'pointer'
                  }}
                >
                  {experience.is_active
                    ? 'إيقاف التجربة مؤقتاً'
                    : 'إعادة تفعيل التجربة'}
                </button>

                <button
                  onClick={() => archiveExperience(experience)}
                  style={{
                    ...actionButtonStyle,
                    background: '#76634f'
                  }}
                >
                  أرشفة التجربة
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* التجارب المؤرشفة */}
      <div style={{
        marginTop: '40px',
        padding: '22px',
        background: '#f7f3ed',
        borderRadius: '14px'
      }}>
        <h2>أرشيف تجاربي</h2>
        <p>
          التجارب الموجودة هنا مخفية عن السياح، لكن بياناتها وحجوزاتها محفوظة.
        </p>

        {archivedExperiences.length === 0 ? (
          <p>لا توجد تجارب مؤرشفة حالياً.</p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '18px',
            marginTop: '20px'
          }}>
            {archivedExperiences.map((experience) => (
              <div
                key={experience.id}
                style={{
                  ...experienceCardStyle,
                  border: '1px solid #c9bca9'
                }}
              >
                <h3>{experience.title}</h3>

                <p>📍 {experience.wilaya} - {experience.city}</p>
                <p>💰 السعر: {experience.price} دج</p>

                <p style={{ color: '#823746', fontWeight: 'bold' }}>
                  هذه التجربة مؤرشفة
                </p>

                <p>
                  تاريخ الأرشفة:
                  {experience.archived_at
                    ? ' ' + new Date(experience.archived_at).toLocaleDateString('ar-DZ')
                    : ' غير محدد'}
                </p>

                <button
                  onClick={() => restoreExperience(experience)}
                  style={{
                    ...actionButtonStyle,
                    background: '#244b36'
                  }}
                >
                  استعادة التجربة
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* إدارة الحجوزات */}
      <div style={{ marginTop: '35px' }}>
        <h2>إدارة الحجوزات</h2>
        <p>طلبات الحجز الواردة على تجاربك الغذائية.</p>

        {bookingsLoading ? (
          <p>جارٍ تحميل الحجوزات...</p>
        ) : bookings.length === 0 ? (
          <p>لا توجد حجوزات حالياً.</p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginTop: '20px'
          }}>
            {bookings.map((booking) => (
              <div
                key={booking.id}
                style={{
                  background: '#fff',
                  border: '1px solid #E5DED2',
                  borderRadius: '14px',
                  padding: '22px',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.04)'
                }}
              >
                <h3>{booking.experiences?.title}</h3>

                <p>
                  📍 {booking.experiences?.wilaya} - {booking.experiences?.city}
                </p>
                <p>📅 تاريخ الحجز: {booking.booking_date}</p>
                <p>👥 عدد الضيوف: {booking.guests}</p>
                <p>💰 المبلغ الإجمالي: {booking.total_price} دج</p>

                <p>
                  الحالة:
                  {booking.status === 'pending'
                    ? ' قيد الانتظار'
                    : booking.status === 'confirmed'
                    ? ' مؤكد'
                    : booking.status === 'completed'
                    ? ' مكتمل'
                    : booking.status === 'rejected'
                    ? ' مرفوض'
                    : ' ملغى'}
                </p>

                {booking.status === 'pending' && (
                  <div style={{
                    display: 'flex',
                    gap: '10px',
                    marginTop: '15px'
                  }}>
                    <button
                      onClick={() =>
                        updateBookingStatus(booking.id, 'confirmed')
                      }
                      style={{
                        background: '#823746',
                        color: '#fff',
                        border: 'none',
                        padding: '10px 18px',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      قبول الحجز
                    </button>

                    <button
                      onClick={() =>
                        updateBookingStatus(booking.id, 'rejected')
                      }
                      style={{
                        background: '#8B3545',
                        color: '#fff',
                        border: 'none',
                        padding: '10px 18px',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      رفض الحجز
                    </button>
                  </div>
                )}

                {booking.status === 'confirmed' &&
                  booking.booking_date <= todayString && (
                    <button
                      onClick={() => completeBooking(booking.id)}
                      style={{
                        background: '#244b36',
                        color: '#fff',
                        border: 'none',
                        padding: '11px 18px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        marginTop: '15px',
                        width: '100%'
                      }}
                    >
                      تأكيد اكتمال التجربة
                    </button>
                  )}

                {booking.status === 'completed' && (
                  <p style={{
                    color: '#244b36',
                    fontWeight: 'bold',
                    marginTop: '15px'
                  }}>
                    ✓ تم إتمام التجربة
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {message && (
        <p style={{
          marginTop: '20px',
          padding: '12px',
          background: '#f5f0e8',
          borderRadius: '8px'
        }}>
          {message}
        </p>
      )}

    </div>
  )
}

const statCardStyle = {
  background: '#fff',
  border: '1px solid #E5DED2',
  borderRadius: '14px',
  padding: '20px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.04)'
}

const statLabelStyle = {
  color: '#777',
  fontSize: '14px',
  margin: '0 0 12px'
}

const statValueStyle = {
  color: '#244b36',
  fontSize: '25px',
  margin: 0
}

export default HostDashboard


