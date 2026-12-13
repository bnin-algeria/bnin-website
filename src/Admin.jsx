
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'

function Admin() {
  const [applications, setApplications] = useState([])
  const [experiences, setExperiences] = useState([])
  const [commissionBookings, setCommissionBookings] = useState([])
  const [commissionPayments, setCommissionPayments] = useState([])
  const [cancellationRequests, setCancellationRequests] = useState([])
const [adminNotes, setAdminNotes] = useState({})

  const [activeTab, setActiveTab] = useState('applications')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const [paymentForms, setPaymentForms] = useState({})
  const [savingHostId, setSavingHostId] = useState(null)

  useEffect(() => {
    const loadData = async () => {
      const { data: isAdmin, error: adminError } =
        await supabase.rpc('is_admin')

      if (adminError || !isAdmin) {
        setMessage('ليس لديك صلاحية الدخول إلى لوحة الإدارة.')
        setLoading(false)
        return
      }

      const { data: applicationsData, error: applicationsError } =
        await supabase
          .from('host_applications')
          .select('*')
          .order('created_at', { ascending: false })

      if (applicationsError) {
        setMessage('تعذر تحميل طلبات المضيفين: ' + applicationsError.message)
        setLoading(false)
        return
      }

      setApplications(applicationsData || [])

      const { data: experiencesData, error: experiencesError } =
        await supabase
          .from('experiences')
          .select('*')
          .order('created_at', { ascending: false })

      if (experiencesError) {
        setMessage('تعذر تحميل التجارب الغذائية: ' + experiencesError.message)
        setLoading(false)
        return
      }

      setExperiences(experiencesData || [])

      // تحميل الحجوزات وربط كل حجز بالمضيف صاحب التجربة
      const { data: bookingsData, error: bookingsError } =
        await supabase
          .from('bookings')
          .select(`
            id,
            total_price,
            status,
            experience_id,
            experiences!inner (
              host_user_id,
              title,
              wilaya
            )
          `)

      if (bookingsError) {
        setMessage('تعذر تحميل بيانات الحجوزات والعمولات: ' + bookingsError.message)
        setLoading(false)
        return
      }

      setCommissionBookings(bookingsData || [])

      // تحميل الدفعات التي سجلها المدير فعلياً
      const { data: paymentsData, error: paymentsError } =
        await supabase
          .from('host_commission_payments')
          .select('*')
          .order('payment_date', { ascending: false })

      if (paymentsError) {
        setMessage('تعذر تحميل دفعات العمولات: ' + paymentsError.message)
        setLoading(false)
        return
      }

      setCommissionPayments(paymentsData || [])

// تحميل طلبات إلغاء الحجوزات
const { data: cancellationData, error: cancellationError } =
  await supabase
    .from('booking_cancellation_requests')
    .select(`
      id,
      booking_id,
      user_id,
      reason,
      status,
      admin_note,
      created_at,
      bookings (
        booking_date,
        total_price,
        guests,
        experiences (
          title,
          wilaya,
          city
        )
      )
    `)
    .order('created_at', { ascending: false })

if (cancellationError) {
  setMessage('تعذر تحميل طلبات الإلغاء: ' + cancellationError.message)
  setLoading(false)
  return
}

setCancellationRequests(cancellationData || [])
setLoading(false)
    }

    loadData()
  }, [])

  const updateStatus = async (applicationId, newStatus) => {
    const action = newStatus === 'approved' ? 'قبول' : 'رفض'

    if (!window.confirm(`هل تريدين ${action} هذا الطلب؟`)) return

    setUpdatingId(applicationId)
    setMessage('')

    const { data, error } = await supabase
      .from('host_applications')
      .update({ status: newStatus })
      .eq('id', applicationId)
      .eq('status', 'pending')
      .select()

    if (error) {
      setMessage('تعذر تحديث الطلب: ' + error.message)
    } else if (!data || data.length === 0) {
      setMessage('لم يتم تحديث الطلب. ربما تمت معالجته مسبقاً.')
    } else {
      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      )
      setMessage('تم تحديث حالة الطلب بنجاح.')
    }

    setUpdatingId(null)
  }

  const updateExperienceStatus = async (experienceId, newStatus) => {
    const action = newStatus === 'approved' ? 'قبول' : 'رفض'

    if (!window.confirm(`هل تريدين ${action} هذه التجربة الغذائية؟`)) return

    setUpdatingId(experienceId)
    setMessage('')

    const { data, error } = await supabase
      .from('experiences')
      .update({ status: newStatus })
      .eq('id', experienceId)
      .eq('status', 'pending')
      .select()

    if (error) {
      setMessage('تعذر تحديث التجربة: ' + error.message)
    } else if (!data || data.length === 0) {
      setMessage('لم يتم تحديث التجربة. ربما تمت معالجتها مسبقاً.')
    } else {
      setExperiences((previous) =>
        previous.map((experience) =>
          experience.id === experienceId
            ? { ...experience, status: newStatus }
            : experience
        )
      )
      setMessage('تم تحديث حالة التجربة بنجاح.')
    }

    setUpdatingId(null)
  }
  const updateCancellationRequest = async (requestId, decision) => {
  const action = decision === 'approved' ? 'قبول' : 'رفض'

  if (!window.confirm(`هل تريدين ${action} طلب إلغاء الحجز؟`)) {
    return
  }

  setUpdatingId(requestId)
  setMessage('')

  const adminNote = adminNotes[requestId]?.trim() || null

  const { error } = await supabase.rpc(
    'review_booking_cancellation_request',
    {
      p_request_id: requestId,
      p_decision: decision,
      p_admin_note: adminNote
    }
  )

  if (error) {
    setMessage('تعذر معالجة الطلب: ' + error.message)
  } else {
    setCancellationRequests((previous) =>
      previous.map((request) =>
        request.id === requestId
          ? {
              ...request,
              status: decision,
              admin_note: adminNote
            }
          : request
      )
    )

    setMessage(
      decision === 'approved'
        ? 'تمت الموافقة على طلب الإلغاء وإلغاء الحجز.'
        : 'تم رفض طلب الإلغاء، وسيبقى الحجز مؤكداً.'
    )
  }

  setUpdatingId(null)
}

  // تجهيز بيانات العمولات حسب المضيف
  const commissionRows = (() => {
    const grouped = new Map()

    commissionBookings
      .filter((booking) => booking.status === 'completed')
      .forEach((booking) => {
        const experience = booking.experiences
        const hostId = experience?.host_user_id

        if (!hostId) return

        if (!grouped.has(hostId)) {
          grouped.set(hostId, {
            hostId,
            due: 0,
            paid: 0,
            experiences: new Set(),
            wilayas: new Set()
          })
        }

        const row = grouped.get(hostId)

        row.due += Number(booking.total_price || 0) * 0.10

        if (experience.title) {
          row.experiences.add(experience.title)
        }

        if (experience.wilaya) {
          row.wilayas.add(experience.wilaya)
        }
      })

    commissionPayments.forEach((payment) => {
      const hostId = payment.host_user_id

      if (!grouped.has(hostId)) {
        grouped.set(hostId, {
          hostId,
          due: 0,
          paid: 0,
          experiences: new Set(),
          wilayas: new Set()
        })
      }

      grouped.get(hostId).paid += Number(payment.amount || 0)
    })

    return Array.from(grouped.values()).map((row) => {
      const due = Math.round((row.due + Number.EPSILON) * 100) / 100
      const paid = Math.round((row.paid + Number.EPSILON) * 100) / 100

      return {
        ...row,
        due,
        paid,
        remaining: Math.max(0, Math.round((due - paid + Number.EPSILON) * 100) / 100)
      }
    })
  })()

  const totalCommissionDue = commissionRows.reduce(
    (sum, row) => sum + row.due,
    0
  )

  const totalCommissionPaid = commissionRows.reduce(
    (sum, row) => sum + row.paid,
    0
  )

  const totalCommissionRemaining = commissionRows.reduce(
    (sum, row) => sum + row.remaining,
    0
  )

  // تغيير بيانات نموذج الدفعة
  const updatePaymentForm = (hostId, field, value) => {
    setPaymentForms((previous) => ({
      ...previous,
      [hostId]: {
        amount: previous[hostId]?.amount || '',
        method: previous[hostId]?.method || 'cash',
        notes: previous[hostId]?.notes || '',
        [field]: value
      }
    }))
  }

  // تسجيل دفعة عمولة عن طريق إجراء قاعدة البيانات الآمن
  const recordPayment = async (hostId) => {
    const form = paymentForms[hostId] || {}
    const amount = Number(form.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage('يرجى إدخال مبلغ صحيح أكبر من صفر.')
      return
    }

    const hostRow = commissionRows.find((row) => row.hostId === hostId)

    if (!hostRow || amount > hostRow.remaining) {
      setMessage('المبلغ المدخل أكبر من العمولة المتبقية على المضيف.')
      return
    }

    if (!window.confirm(`هل تؤكدين تسجيل دفعة بقيمة ${amount} دج؟`)) {
      return
    }

    setSavingHostId(hostId)
    setMessage('')

    const { error } = await supabase.rpc('record_commission_payment', {
      p_host_user_id: hostId,
      p_amount: amount,
      p_payment_method: form.method || 'cash',
      p_notes: form.notes?.trim() || null
    })

    if (error) {
      setMessage('تعذر تسجيل الدفعة: ' + error.message)
      setSavingHostId(null)
      return
    }

    // تحديث سجل الدفعات بعد نجاح التسجيل
    const { data: paymentsData, error: paymentsError } =
      await supabase
        .from('host_commission_payments')
        .select('*')
        .order('payment_date', { ascending: false })

    if (paymentsError) {
      setMessage('تم تسجيل الدفعة، لكن تعذر تحديث قائمة الدفعات: ' + paymentsError.message)
    } else {
      setCommissionPayments(paymentsData || [])
      setPaymentForms((previous) => ({
        ...previous,
        [hostId]: {
          amount: '',
          method: 'cash',
          notes: ''
        }
      }))
      setMessage('تم تسجيل دفعة العمولة بنجاح.')
    }

    setSavingHostId(null)
  }

  const getHostType = (type) => {
    if (type === 'family') return 'عائلة'
    if (type === 'chef') return 'طاهٍ'
    if (type === 'restaurant') return 'مطعم'
    return type
  }

  const getExperienceType = (type) => {
    if (type === 'meal') return 'وجبة تقليدية'
    if (type === 'workshop') return 'ورشة طبخ'
    if (type === 'tasting') return 'تذوق'
    return type
  }

  const getStatus = (status) => {
    if (status === 'pending') return 'قيد المراجعة'
    if (status === 'approved') return 'مقبول'
    if (status === 'rejected') return 'مرفوض'
    return status
  }

  const getPaymentMethod = (method) => {
    if (method === 'cash') return 'نقداً'
    if (method === 'bank_transfer') return 'تحويل بنكي'
    if (method === 'other') return 'طريقة أخرى'
    return method
  }
  

const getHostApplication = (experience) => {
  return applications.find(
    (application) =>
      application.id === experience.host_application_id
  ) || applications.find(
    (application) =>
      application.user_id === experience.host_user_id
  )
}

const getHostName = (experience) => {
  const host = getHostApplication(experience)

  return host?.full_name || 'اسم المضيف غير متوفر'
}

  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString('fr-DZ', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }) + ' دج'
  }

  const pendingApplications = applications.filter(
    (item) => item.status === 'pending'
  ).length

  const pendingExperiences = experiences.filter(
    (item) => item.status === 'pending'
  ).length

  const colors = {
    green: '#193D32',
    greenLight: '#E8F0EB',
    ivory: '#F7F4ED',
    burgundy: '#81434B',
    gold: '#B99A62',
    text: '#26352E',
    muted: '#858B84',
    border: '#E9E5DC',
    white: '#FFFFFF'
  }

  const styles = {
    page: {
      minHeight: '100vh',
      background: colors.ivory,
      display: 'flex',
      flexWrap: 'wrap',
      direction: 'rtl',
      fontFamily: "'Tajawal', sans-serif",
      color: colors.text
    },
    sidebar: {
      width: '230px',
      flex: '0 1 230px',
      minHeight: '100vh',
      background: colors.green,
      color: colors.white,
      padding: '30px 20px',
      fontWeight: 500,
      boxSizing: 'border-box'
    },
    logo: {
      fontSize: '30px',
      fontWeight: 800,
      letterSpacing: '3px',
      color: '#F4EBDD',
      marginBottom: '8px'
    },
    sideSubtitle: {
      color: '#C5CFC8',
      fontSize: '13px',
      fontWeight: 400,
      marginBottom: '45px'
    },
    sideLabel: {
      color: '#AABBB0',
      fontSize: '12px',
      fontWeight: 600,
      marginBottom: '15px'
    },
    navButton: (active) => ({
      display: 'block',
      width: '100%',
      textAlign: 'right',
      padding: '14px 15px',
      marginBottom: '10px',
      border: 'none',
      borderRadius: '10px',
      background: active ? '#F4EBDD' : 'transparent',
      color: active ? colors.green : '#E5EAE5',
      fontSize: '14px',
      fontWeight: active ? 700 : 500,
      cursor: 'pointer',
      fontFamily: "'Tajawal', sans-serif"
    }),
    main: {
      flex: '1 1 500px',
      minWidth: '0',
      padding: '35px',
      fontWeight: 400,
      boxSizing: 'border-box'
    },
    top: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '15px',
      marginBottom: '30px'
    },
    heading: {
      fontSize: '28px',
      fontWeight: 800,
      margin: '0 0 8px',
      color: colors.green
    },
    subtitle: {
      color: colors.muted,
      fontSize: '14px',
      fontWeight: 400,
      margin: 0
    },
    adminBadge: {
      background: '#E8F0EB',
      color: colors.green,
      padding: '10px 16px',
      borderRadius: '30px',
      fontSize: '13px',
      fontWeight: 600
    },
    stats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '18px',
      marginBottom: '30px'
    },
    statCard: {
      background: colors.white,
      border: `1px solid ${colors.border}`,
      borderRadius: '16px',
      padding: '22px',
      fontWeight: 400,
      boxShadow: '0 4px 15px rgba(30,50,40,0.03)'
    },
    statNumber: {
      fontSize: '30px',
      fontWeight: 800,
      color: colors.green,
      margin: '10px 0 5px'
    },
    statLabel: {
      color: colors.muted,
      fontSize: '13px',
      fontWeight: 500
    },
    section: {
      background: colors.white,
      border: `1px solid ${colors.border}`,
      borderRadius: '18px',
      padding: '25px',
      marginBottom: '22px',
      boxShadow: '0 5px 20px rgba(30,50,40,0.03)',
      fontWeight: 400
    },
    sectionTitle: {
      color: colors.green,
      fontSize: '21px',
      fontWeight: 800,
      margin: '0 0 8px'
    },
    sectionSubtitle: {
      color: colors.muted,
      fontSize: '13px',
      fontWeight: 400,
      marginBottom: '22px'
    },
    card: {
      background: '#FCFBF8',
      border: `1px solid ${colors.border}`,
      borderRadius: '15px',
      padding: '22px',
      marginTop: '18px',
      fontWeight: 400
    },
    cardTitle: {
      fontSize: '19px',
      fontWeight: 700,
      color: colors.green,
      margin: '0 0 18px'
    },
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
      gap: '14px',
      marginBottom: '18px'
    },
    info: {
      background: colors.white,
      borderRadius: '10px',
      padding: '13px',
      border: `1px solid ${colors.border}`,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: '1.8'
    },
    description: {
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: '1.9',
      color: '#59635C',
      margin: '12px 0'
    },
    badge: (status) => ({
      display: 'inline-block',
      padding: '7px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 700,
      background: status === 'approved'
        ? '#E4F2E8'
        : status === 'rejected'
          ? '#F7E8E8'
          : '#F8F0DD',
      color: status === 'approved'
        ? '#28633D'
        : status === 'rejected'
          ? '#9A4242'
          : '#916D26'
    }),
    actions: {
      display: 'flex',
      gap: '10px',
      flexWrap: 'wrap',
      marginTop: '20px'
    },
    approve: {
      background: colors.green,
      color: colors.white,
      border: 'none',
      borderRadius: '9px',
      padding: '11px 22px',
      cursor: 'pointer',
      fontWeight: 600,
      fontFamily: "'Tajawal', sans-serif"
    },
    reject: {
      background: '#F5E9E9',
      color: colors.burgundy,
      border: '1px solid #EAD5D5',
      borderRadius: '9px',
      padding: '11px 22px',
      cursor: 'pointer',
      fontWeight: 600,
      fontFamily: "'Tajawal', sans-serif"
    },
    message: {
      background: '#E8F0EB',
      color: colors.green,
      padding: '14px 18px',
      borderRadius: '10px',
      marginBottom: '20px',
      fontSize: '14px',
      fontWeight: 500
    },
    empty: {
      textAlign: 'center',
      padding: '35px 15px',
      color: colors.muted,
      background: '#FCFBF8',
      borderRadius: '12px',
      marginTop: '15px'
    },
    input: {
      width: '100%',
      boxSizing: 'border-box',
      padding: '12px',
      border: `1px solid ${colors.border}`,
      borderRadius: '9px',
      background: colors.white,
      color: colors.text,
      fontSize: '14px',
      fontFamily: "'Tajawal', sans-serif",
      marginTop: '7px'
    },
    paymentButton: {
      background: colors.green,
      color: colors.white,
      border: 'none',
      borderRadius: '9px',
      padding: '12px 20px',
      cursor: 'pointer',
      fontWeight: 700,
      fontFamily: "'Tajawal', sans-serif"
    }
  }

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>BNIN</div>
        <div style={styles.sideSubtitle}>منصة سياحة الطعام الجزائرية</div>

        <p style={styles.sideLabel}>القائمة الرئيسية</p>

        <button
          style={styles.navButton(activeTab === 'applications')}
          onClick={() => {
            setActiveTab('applications')
            setMessage('')
          }}
        >
          ◈　طلبات المضيفين
        </button>

        <button
          style={styles.navButton(activeTab === 'experiences')}
          onClick={() => {
            setActiveTab('experiences')
            setMessage('')
          }}
        >
          ◈　التجارب الغذائية
        </button>

        <button
          style={styles.navButton(activeTab === 'commissions')}
          onClick={() => {
            setActiveTab('commissions')
            setMessage('')
          }}
        >
          ◈　العمولات والأرباح
        </button>
        <button
  style={styles.navButton(activeTab === 'cancellations')}
  onClick={() => {
    setActiveTab('cancellations')
    setMessage('')
  }}
>
  ◈　طلبات إلغاء الحجوزات
</button>

        <button
          onClick={() => window.location.reload()}
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'right',
            padding: '14px 15px',
            marginTop: '25px',
            border: '1px solid #AABBB0',
            borderRadius: '10px',
            background: 'transparent',
            color: '#F4EBDD',
            fontSize: '14px',
            fontFamily: "'Tajawal', sans-serif",
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          ←　العودة إلى الصفحة الرئيسية
        </button>

        <div style={{
          marginTop: '55px',
          borderTop: '1px solid #456357',
          paddingTop: '20px',
          color: '#AABBB0',
          fontSize: '12px',
          lineHeight: '2'
        }}>
          إدارة المنصة
          <br />
          BNIN Administration
        </div>
      </aside>

      <main style={styles.main}>
        <header style={styles.top}>
          <div>
            <h1 style={styles.heading}>لوحة الإدارة</h1>
            <p style={styles.subtitle}>
              مرحباً بك في مركز إدارة منصة BNIN
            </p>
          </div>

          <div style={styles.adminBadge}>ADMIN PANEL</div>
        </header>

        {message && (
          <div style={styles.message}>
            {message}
          </div>
        )}

        {loading ? (
          <div style={styles.section}>
            جارٍ تحميل بيانات لوحة الإدارة...
          </div>
        ) : (
          <>
            {activeTab !== 'commissions' && (
              <div style={styles.stats}>
                <div style={styles.statCard}>
                  <div style={{ color: colors.gold, fontSize: '22px' }}>◈</div>
                  <div style={styles.statNumber}>{applications.length}</div>
                  <div style={styles.statLabel}>إجمالي طلبات المضيفين</div>
                </div>

                <div style={styles.statCard}>
                  <div style={{ color: colors.gold, fontSize: '22px' }}>◈</div>
                  <div style={styles.statNumber}>{pendingApplications}</div>
                  <div style={styles.statLabel}>طلبات تنتظر المراجعة</div>
                </div>

                <div style={styles.statCard}>
                  <div style={{ color: colors.gold, fontSize: '22px' }}>◈</div>
                  <div style={styles.statNumber}>{experiences.length}</div>
                  <div style={styles.statLabel}>إجمالي التجارب الغذائية</div>
                </div>

                <div style={styles.statCard}>
                  <div style={{ color: colors.gold, fontSize: '22px' }}>◈</div>
                  <div style={styles.statNumber}>{pendingExperiences}</div>
                  <div style={styles.statLabel}>تجارب تنتظر المراجعة</div>
                </div>
              </div>
            )}

            {activeTab === 'applications' && (
              <section style={styles.section}>
                <h2 style={styles.sectionTitle}>طلبات المضيفين</h2>
                <p style={styles.sectionSubtitle}>
                  مراجعة طلبات العائلات والطهاة والمطاعم الراغبة في الانضمام
                </p>

                {applications.length === 0 && (
                  <div style={styles.empty}>
                    لا توجد طلبات مضيفين حالياً.
                  </div>
                )}

                {applications.map((application) => (
                  <div key={application.id} style={styles.card}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px'
                    }}>
                      <h3 style={styles.cardTitle}>
                        {application.experience_title}
                      </h3>

                      <span style={styles.badge(application.status)}>
                        {getStatus(application.status)}
                      </span>
                    </div>

                    <div style={styles.infoGrid}>
                      <div style={styles.info}>
  <strong>اسم المضيف</strong>
  <br />
  {application.full_name || 'غير مسجل'}
</div>
                      <div style={styles.info}>
                        <strong>نوع المضيف</strong>
                        <br />
                        {getHostType(application.host_type)}
                      </div>

                      <div style={styles.info}>
                        <strong>الولاية</strong>
                        <br />
                        {application.wilaya}
                      </div>

                      <div style={styles.info}>
                        <strong>المدينة</strong>
                        <br />
                        {application.city || 'غير محددة'}
                      </div>

                      <div style={styles.info}>
                        <strong>رقم الهاتف</strong>
                        <br />
                        {application.phone || 'غير متوفر'}
                      </div>
                    </div>

                    <p style={styles.description}>
                      <strong>وصف التجربة:</strong>
                      <br />
                      {application.description}
                    </p>

                    <p style={{
                      fontSize: '12px',
                      color: colors.muted,
                      wordBreak: 'break-all'
                    }}>
                      معرّف صاحب الطلب: {application.user_id}
                    </p>

                    {application.status === 'pending' && (
                      <div style={styles.actions}>
                        <button
                          style={styles.approve}
                          onClick={() => updateStatus(application.id, 'approved')}
                          disabled={updatingId === application.id}
                        >
                          قبول الطلب
                        </button>

                        <button
                          style={styles.reject}
                          onClick={() => updateStatus(application.id, 'rejected')}
                          disabled={updatingId === application.id}
                        >
                          رفض الطلب
                        </button>
                      </div>
                    )}

                    {updatingId === application.id && (
                      <p style={styles.description}>جارٍ تحديث الطلب...</p>
                    )}
                  </div>
                ))}
              </section>
            )}

            {activeTab === 'experiences' && (
              <section style={styles.section}>
                <h2 style={styles.sectionTitle}>إدارة التجارب الغذائية</h2>
                <p style={styles.sectionSubtitle}>
                  مراجعة التجارب المقدمة من المضيفين والتحكم في نشرها على المنصة
                </p>

                <div style={{
                  background: colors.greenLight,
                  padding: '15px',
                  borderRadius: '10px',
                  color: colors.green,
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  عدد التجارب الغذائية: {experiences.length}
                </div>

                {experiences.length === 0 && (
                  <div style={styles.empty}>
                    لا توجد تجارب غذائية حالياً.
                  </div>
                )}

                {experiences.map((experience) => (
                  <div key={experience.id} style={styles.card}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px'
                    }}>
                      <h3 style={styles.cardTitle}>
                        {experience.title}
                      </h3>

                      <span style={styles.badge(experience.status)}>
                        {getStatus(experience.status)}
                      </span>
                    </div>

                    <div style={styles.infoGrid}>
                      <div style={styles.info}>
                        <strong>نوع التجربة</strong>
                        <br />
                        {getExperienceType(experience.experience_type)}
                      </div>

                      <div style={styles.info}>
                        <strong>الولاية</strong>
                        <br />
                        {experience.wilaya}
                      </div>

                      <div style={styles.info}>
                        <strong>البلدية</strong>
                        <br />
                        {experience.city}
                      </div>

                      <div style={styles.info}>
                        <strong>السعر</strong>
                        <br />
                        {experience.price} دج
                      </div>

                      <div style={styles.info}>
                        <strong>المدة</strong>
                        <br />
                        {experience.duration_minutes} دقيقة
                      </div>

                      <div style={styles.info}>
                        <strong>عدد الضيوف</strong>
                        <br />
                        {experience.max_guests}
                      </div>
                    </div>

                    <p style={styles.description}>
                      <strong>الوصف:</strong>
                      <br />
                      {experience.description}
                    </p>
{(() => {
  const host = getHostApplication(experience)

  return (
    <div style={{
      marginTop: '15px',
      padding: '15px',
      background: colors.greenLight,
      border: `1px solid ${colors.border}`,
      borderRadius: '12px'
    }}>
      <h4 style={{
        color: colors.green,
        margin: '0 0 12px'
      }}>
        معلومات المضيف
      </h4>

      <div style={styles.infoGrid}>
        <div style={styles.info}>
          <strong>اسم المضيف</strong>
          <br />
          {getHostName(experience)}
        </div>

        <div style={styles.info}>
          <strong>نوع المضيف</strong>
          <br />
          {getHostType(host?.host_type)}
        </div>

        <div style={styles.info}>
          <strong>رقم الهاتف</strong>
          <br />
          {host?.phone || 'غير متوفر'}
        </div>

        <div style={styles.info}>
          <strong>الولاية</strong>
          <br />
          {host?.wilaya || experience.wilaya || 'غير محددة'}
        </div>

        <div style={styles.info}>
          <strong>البلدية</strong>
          <br />
          {host?.city || experience.city || 'غير محددة'}
        </div>
      </div>
    </div>
  )
})()}
                    {experience.image_url && (
                      <p>
                        <a
                          href={experience.image_url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: colors.burgundy }}
                        >
                          عرض صورة التجربة
                        </a>
                      </p>
                    )}

                    {experience.status === 'pending' && (
                      <div style={styles.actions}>
                        <button
                          style={styles.approve}
                          onClick={() =>
                            updateExperienceStatus(experience.id, 'approved')
                          }
                          disabled={updatingId === experience.id}
                        >
                          قبول التجربة
                        </button>

                        <button
                          style={styles.reject}
                          onClick={() =>
                            updateExperienceStatus(experience.id, 'rejected')
                          }
                          disabled={updatingId === experience.id}
                        >
                          رفض التجربة
                        </button>
                      </div>
                    )}

                    {updatingId === experience.id && (
                      <p style={styles.description}>جارٍ تحديث التجربة...</p>
                    )}
                  </div>
                ))}
              </section>
            )}

            {activeTab === 'commissions' && (
              <>
                <div style={styles.stats}>
                  <div style={styles.statCard}>
                    <div style={{ color: colors.gold, fontSize: '22px' }}>◈</div>
                    <div style={styles.statNumber}>
                      {formatMoney(totalCommissionDue)}
                    </div>
                    <div style={styles.statLabel}>إجمالي العمولات المستحقة</div>
                  </div>

                  <div style={styles.statCard}>
                    <div style={{ color: colors.gold, fontSize: '22px' }}>◈</div>
                    <div style={styles.statNumber}>
                      {formatMoney(totalCommissionPaid)}
                    </div>
                    <div style={styles.statLabel}>إجمالي العمولات المسددة</div>
                  </div>

                  <div style={styles.statCard}>
                    <div style={{ color: colors.gold, fontSize: '22px' }}>◈</div>
                    <div style={styles.statNumber}>
                      {formatMoney(totalCommissionRemaining)}
                    </div>
                    <div style={styles.statLabel}>إجمالي العمولات غير المسددة</div>
                  </div>
                </div>

                <section style={styles.section}>
                  <h2 style={styles.sectionTitle}>العمولات والأرباح</h2>
                  <p style={styles.sectionSubtitle}>
                    متابعة عمولة Bnin بنسبة 10% من الحجوزات المكتملة فقط
                  </p>

                  <div style={{
                    background: colors.greenLight,
                    padding: '15px',
                    borderRadius: '10px',
                    color: colors.green,
                    fontSize: '13px',
                    lineHeight: '1.9',
                    marginBottom: '20px'
                  }}>
                    تُحسب العمولة بعد إتمام التجربة. لا تُعتبر العمولة مسددة إلا بعد تسجيل الدفعة فعلياً في النظام.
                  </div>

                  {commissionRows.length === 0 && (
                    <div style={styles.empty}>
                      لا توجد عمولات مسجلة حالياً. ستظهر مستحقات المضيفين بعد إتمام الحجوزات.
                    </div>
                  )}

                  {commissionRows.map((row) => {
                    const form = paymentForms[row.hostId] || {
                      amount: '',
                      method: 'cash',
                      notes: ''
                    }

                    return (
                      <div key={row.hostId} style={styles.card}>
                       <h3 style={styles.cardTitle}>
  مستحقات: {getHostName(row.hostId)}
</h3>

                        <p style={{
                          fontSize: '12px',
                          color: colors.muted,
                          wordBreak: 'break-all',
                          marginTop: '-8px'
                        }}>
                          معرّف المضيف: {row.hostId}
                        </p>

                        <div style={styles.infoGrid}>
                          <div style={styles.info}>
                            <strong>العمولات المستحقة</strong>
                            <br />
                            <span style={{ color: colors.green, fontWeight: 800 }}>
                              {formatMoney(row.due)}
                            </span>
                          </div>

                          <div style={styles.info}>
                            <strong>المبالغ المسددة</strong>
                            <br />
                            <span style={{ color: '#28633D', fontWeight: 800 }}>
                              {formatMoney(row.paid)}
                            </span>
                          </div>

                          <div style={styles.info}>
                            <strong>المبلغ المتبقي</strong>
                            <br />
                            <span style={{ color: colors.burgundy, fontWeight: 800 }}>
                              {formatMoney(row.remaining)}
                            </span>
                          </div>

                          <div style={styles.info}>
                            <strong>الولايات</strong>
                            <br />
                            {[...row.wilayas].join('، ') || 'غير محددة'}
                          </div>
                        </div>

                        {row.experiences.size > 0 && (
                          <p style={styles.description}>
                            <strong>التجارب التي أكملت حجوزاتها:</strong>
                            <br />
                            {[...row.experiences].join('، ')}
                          </p>
                        )}

                        {row.remaining > 0 ? (
                          <div style={{
                            marginTop: '22px',
                            padding: '18px',
                            background: colors.white,
                            border: `1px solid ${colors.border}`,
                            borderRadius: '12px'
                          }}>
                            <h4 style={{
                              color: colors.green,
                              margin: '0 0 15px',
                              fontSize: '16px'
                            }}>
                              تسجيل دفعة جديدة
                            </h4>

                            <div style={styles.infoGrid}>
                              <label style={{ fontSize: '13px', fontWeight: 600 }}>
                                مبلغ الدفعة بالدينار
                                <input
                                  type="number"
                                  min="1"
                                  max={row.remaining}
                                  step="0.01"
                                  value={form.amount}
                                  onChange={(event) =>
                                    updatePaymentForm(row.hostId, 'amount', event.target.value)
                                  }
                                  placeholder="مثال: 300"
                                  style={styles.input}
                                />
                              </label>

                              <label style={{ fontSize: '13px', fontWeight: 600 }}>
                                طريقة الدفع
                                <select
                                  value={form.method}
                                  onChange={(event) =>
                                    updatePaymentForm(row.hostId, 'method', event.target.value)
                                  }
                                  style={styles.input}
                                >
                                  <option value="cash">نقداً</option>
                                  <option value="bank_transfer">تحويل بنكي</option>
                                  <option value="other">طريقة أخرى</option>
                                </select>
                              </label>
                            </div>

                            <label style={{ fontSize: '13px', fontWeight: 600 }}>
                              ملاحظات (اختياري)
                              <input
                                type="text"
                                value={form.notes}
                                onChange={(event) =>
                                  updatePaymentForm(row.hostId, 'notes', event.target.value)
                                }
                                placeholder="مثال: تسديد عمولة شهر ديسمبر"
                                style={styles.input}
                              />
                            </label>

                            <button
                              style={{
                                ...styles.paymentButton,
                                marginTop: '15px',
                                opacity: savingHostId === row.hostId ? 0.6 : 1
                              }}
                              onClick={() => recordPayment(row.hostId)}
                              disabled={savingHostId !== null}
                            >
                              {savingHostId === row.hostId
                                ? 'جارٍ تسجيل الدفعة...'
                                : 'تسجيل الدفعة'}
                            </button>
                          </div>
                        ) : (
                          <div style={{
                            marginTop: '15px',
                            padding: '12px',
                            borderRadius: '9px',
                            background: '#E4F2E8',
                            color: '#28633D',
                            fontSize: '13px',
                            fontWeight: 700
                          }}>
                            تم تسديد كامل العمولة المستحقة.
                          </div>
                        )}
                      </div>
                    )
                  })}
                </section>

                <section style={styles.section}>
                  <h2 style={styles.sectionTitle}>سجل الدفعات</h2>
                  <p style={styles.sectionSubtitle}>
                    جميع دفعات العمولات التي تم تسجيلها فعلياً
                  </p>

                  {commissionPayments.length === 0 ? (
                    <div style={styles.empty}>
                      لم يتم تسجيل أي دفعات حتى الآن.
                    </div>
                  ) : (
                    commissionPayments.map((payment) => (
                      <div key={payment.id} style={styles.card}>
                        <div style={styles.infoGrid}>
                          <div style={styles.info}>
                            <strong>المبلغ</strong>
                            <br />
                            {formatMoney(payment.amount)}
                          </div>

                          <div style={styles.info}>
                            <strong>تاريخ الدفع</strong>
                            <br />
                            {payment.payment_date}
                          </div>

                          <div style={styles.info}>
                            <strong>طريقة الدفع</strong>
                            <br />
                            {getPaymentMethod(payment.payment_method)}
                          </div>
                        </div>

                        <p style={styles.description}>
                          <strong>المضيف:</strong>
<br />
{getHostName(payment.host_user_id)}
                        </p>

                        {payment.notes && (
                          <p style={styles.description}>
                            <strong>ملاحظات:</strong> {payment.notes}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

          {activeTab === 'cancellations' && (
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>طلبات إلغاء الحجوزات</h2>
              <p style={styles.sectionSubtitle}>
                مراجعة طلبات السياح واتخاذ قرار بشأن إلغاء الحجوزات المؤكدة
              </p>

              {cancellationRequests.length === 0 ? (
                <div style={styles.empty}>
                  لا توجد طلبات إلغاء حجوزات حالياً.
                </div>
              ) : (
                cancellationRequests.map((request) => {
                  const booking = request.bookings
                  const experience = booking?.experiences

                  return (
                    <div key={request.id} style={styles.card}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px'
                      }}>
                        <h3 style={styles.cardTitle}>
                          {experience?.title || 'تجربة غذائية'}
                        </h3>

                        <span style={styles.badge(request.status)}>
                          {request.status === 'pending'
                            ? 'قيد المراجعة'
                            : request.status === 'approved'
                            ? 'تمت الموافقة'
                            : 'تم الرفض'}
                        </span>
                      </div>

                      <div style={styles.infoGrid}>
                        <div style={styles.info}>
                          <strong>الولاية</strong>
                          <br />
                          {experience?.wilaya || 'غير محددة'}
                        </div>

                        <div style={styles.info}>
                          <strong>المدينة</strong>
                          <br />
                          {experience?.city || 'غير محددة'}
                        </div>

                        <div style={styles.info}>
                          <strong>تاريخ الحجز</strong>
                          <br />
                          {booking?.booking_date || 'غير متوفر'}
                        </div>

                        <div style={styles.info}>
                          <strong>عدد الضيوف</strong>
                          <br />
                          {booking?.guests ?? 'غير متوفر'}
                        </div>

                        <div style={styles.info}>
                          <strong>قيمة الحجز</strong>
                          <br />
                          {formatMoney(booking?.total_price)}
                        </div>

                        <div style={styles.info}>
                          <strong>تاريخ طلب الإلغاء</strong>
                          <br />
                          {new Date(request.created_at).toLocaleDateString('fr-DZ')}
                        </div>
                      </div>

                      <div style={{
                        background: '#F7F4ED',
                        padding: '16px',
                        borderRadius: '10px',
                        marginTop: '12px'
                      }}>
                        <strong style={{ color: colors.green }}>
                          سبب طلب الإلغاء:
                        </strong>

                        <p style={styles.description}>
                          {request.reason}
                        </p>
                      </div>

                      <p style={{
                        fontSize: '12px',
                        color: colors.muted,
                        wordBreak: 'break-all'
                      }}>
                        معرّف السائح: {request.user_id}
                      </p>

                      {request.status === 'pending' ? (
                        <>
                          <label style={{
                            display: 'block',
                            marginTop: '18px',
                            fontSize: '14px',
                            fontWeight: 700,
                            color: colors.green
                          }}>
                            ملاحظة الإدارة (اختيارية)

                            <textarea
                              value={adminNotes[request.id] || ''}
                              onChange={(event) =>
                                setAdminNotes((previous) => ({
                                  ...previous,
                                  [request.id]: event.target.value
                                }))
                              }
                              placeholder="اكتبي ملاحظة للسائح..."
                              rows={3}
                              maxLength={1000}
                              style={{
                                ...styles.input,
                                resize: 'vertical'
                              }}
                            />
                          </label>

                          <div style={styles.actions}>
                            <button
                              style={styles.approve}
                              onClick={() =>
                                updateCancellationRequest(request.id, 'approved')
                              }
                              disabled={updatingId === request.id}
                            >
                              الموافقة على الإلغاء
                            </button>

                            <button
                              style={styles.reject}
                              onClick={() =>
                                updateCancellationRequest(request.id, 'rejected')
                              }
                              disabled={updatingId === request.id}
                            >
                              رفض الطلب
                            </button>
                          </div>

                          {updatingId === request.id && (
                            <p style={styles.description}>
                              جارٍ معالجة الطلب...
                            </p>
                          )}
                        </>
                      ) : (
                        request.admin_note && (
                          <p style={styles.description}>
                            <strong>ملاحظة الإدارة:</strong>
                            {' '}{request.admin_note}
                          </p>
                        )
                      )}
                    </div>
                  )
                })
              )}
            </section>
          )}

          </>
        )}
      </main>
    </div>
  )
}

export default Admin


