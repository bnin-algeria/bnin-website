
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import './Host.css'

function Host() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    wilaya: 'سيدي بلعباس',
    city: '',
    type: 'عائلة',
    experience: '',
    description: '',
  })

  const [identityFile, setIdentityFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
 const [application, setApplication] = useState(null)
const [checkingApplication, setCheckingApplication] = useState(true)
 

useEffect(() => {
  const checkApplication = async () => {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setCheckingApplication(false)
      return
    }

    const { data: activeApplication, error: activeError } =
      await supabase
        .from('host_applications')
        .select(`
          id,
          full_name,
          host_type,
          wilaya,
          experience_title,
          status,
          created_at
        `)
        .eq('user_id', user.id)
        .in('status', ['pending', 'approved'])
        .order('created_at', { ascending: false })
        .limit(1)

    if (activeError) {
      console.error('Application check error:', activeError.message)
      setCheckingApplication(false)
      return
    }

    if (activeApplication?.length > 0) {
      setApplication(activeApplication[0])
    } else {
      const { data: rejectedApplication, error } = await supabase
        .from('host_applications')
        .select(`
          id,
          full_name,
          host_type,
          wilaya,
          experience_title,
          status,
          created_at
        `)
        .eq('user_id', user.id)
        .eq('status', 'rejected')
        .order('created_at', { ascending: false })
        .limit(1)

      if (error) {
        console.error('Rejected application check error:', error.message)
      } else {
        setApplication(rejectedApplication?.[0] || null)
      }
    }

    setCheckingApplication(false)
  }

  checkApplication()
}, [])



  const updateForm = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleIdentityChange = (e) => {
    const file = e.target.files[0]

    if (!file) {
      setIdentityFile(null)
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP.')
      e.target.value = ''
      setIdentityFile(null)
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('حجم الصورة يجب ألا يتجاوز 5MB.')
      e.target.value = ''
      setIdentityFile(null)
      return
    }

    setIdentityFile(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setMessage('')

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('يرجى تسجيل الدخول أولاً.')
      }

const { data: activeApplications, error: checkError } =
  await supabase
    .from('host_applications')
    .select('id, status')
    .eq('user_id', user.id)
    .in('status', ['pending', 'approved'])
    .limit(1)

if (checkError) throw checkError

if (activeApplications?.length > 0) {
  throw new Error(
    activeApplications[0].status === 'approved'
      ? 'لديك طلب مقبول بالفعل.'
      : 'لديك طلب قيد المراجعة بالفعل.'
  )
}

      const hostType = {
        'عائلة': 'family',
        'طاهٍ محترف': 'chef',
        'مطعم': 'restaurant',
      }

      const { error } = await supabase
        .from('host_applications')
        .insert({
  user_id: user.id,
  full_name: form.name.trim(),
  phone: form.phone,
  host_type: hostType[form.type],
  wilaya: form.wilaya,
  city: form.city,
  experience_title: form.experience,
  description: form.description,
})

      if (error) throw error

      setMessage('تم إرسال طلبك بنجاح! طلبك الآن قيد المراجعة.')

    } catch (error) {
      setMessage('تعذر إرسال الطلب: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="host-page" dir="rtl">

      <header className="host-header">
        <a href="/" className="host-logo">
          <span>ب</span> BNIN
        </a>
        <a href="/" className="host-back">العودة إلى الرئيسية ←</a>
      </header>

      <section className="host-hero">
        <span>مجتمع مضيفي BNIN</span>
        <h1>
          شارك نكهات منطقتك،
          <br />
          <em>وافتح أبوابها للعالم.</em>
        </h1>
        <p>
          لكل منطقة حكاية، ولكل مائدة نكهة مميزة.
          انضم إلينا وشارك تجارب الضيافة والمطبخ الجزائري.
        </p>
      </section>

      <section className="host-form-section">
        <div className="host-form-intro">
          <span>01 — طلب الانضمام</span>
          <h2>لنتعرف عليك.</h2>
          <p>
            أخبرنا عن نفسك وعن تجربة الطعام التي ترغب
            في مشاركتها مع زوار الجزائر.
          </p>
        </div>

    
{checkingApplication ? (
  <div className="host-form">
    <p>جارٍ التحقق من طلب الانضمام...</p>
  </div>
) : application && application.status !== 'rejected' ? (
  <div className="host-form">
    <h3>طلب الانضمام إلى BNIN</h3>
<p>
  <strong>اسم المضيف:</strong> {application.full_name || 'غير مسجل'}
</p>
    <h2>{application.experience_title}</h2>

    <p>
      <strong>الولاية:</strong> {application.wilaya}
    </p>

    <p>
      <strong>حالة الطلب:</strong>
      {application.status === 'pending' && ' قيد المراجعة'}
      {application.status === 'approved' && ' مقبول'}
      {application.status === 'rejected' && ' مرفوض'}
    </p>

    {application.status === 'pending' && (
      <p>طلبك قيد المراجعة، سنخبرك عند اتخاذ القرار.</p>
    )}

    {application.status === 'approved' && (
      <p>
        تهانينا! تم قبول طلبك. يمكنك الآن الانتقال إلى لوحة المضيف.
      </p>
    )}

    {application.status === 'rejected' && (
      <p>
        نعتذر، لم تتم الموافقة على طلبك.
      </p>
    )}
  </div>
) : (
  <form className="host-form" onSubmit={handleSubmit}>

{application?.status === 'rejected' && (
  <div className="host-note">
    <h3>يمكنك إعادة التقديم!</h3>
    <p>
      تم رفض طلبك السابق. يمكنك مراجعة معلوماتك
      وإرسال طلب جديد للانضمام إلى مجتمع BNIN.
    </p>
  </div>
)}


          <h3>المعلومات الشخصية</h3>

          <label>الاسم الكامل</label>
          <input
            name="name"
            value={form.name}
            onChange={updateForm}
            placeholder="أدخل اسمك الكامل"
            required
          />

          <label>البريد الإلكتروني</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={updateForm}
            placeholder="example@email.com"
            required
          />

          <label>رقم الهاتف</label>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={updateForm}
            placeholder="رقم الهاتف مع رمز الدولة"
            required
          />

          <div className="host-divider"></div>

          <h3>موقعك ونوع نشاطك</h3>

          <label>الولاية</label>
          <select
            name="wilaya"
            value={form.wilaya}
            onChange={updateForm}
          >
            {[
              'سيدي بلعباس', 'أدرار', 'الشلف', 'الأغواط',
              'أم البواقي', 'باتنة', 'بجاية', 'بسكرة',
              'بشار', 'البليدة', 'البويرة', 'تمنراست',
              'تبسة', 'تلمسان', 'تيارت', 'تيزي وزو',
              'الجزائر العاصمة', 'الجلفة', 'جيجل', 'سطيف',
              'سعيدة', 'سكيكدة', 'عنابة', 'قالمة',
              'قسنطينة', 'المدية', 'مستغانم', 'المسيلة',
              'معسكر', 'ورقلة', 'وهران', 'البيض',
              'إليزي', 'برج بوعريريج', 'بومرداس', 'الطارف',
              'تندوف', 'تيسمسيلت', 'الوادي', 'خنشلة',
              'سوق أهراس', 'تيبازة', 'ميلة', 'عين الدفلى',
              'النعامة', 'عين تموشنت', 'غرداية', 'غليزان',
              'تيميمون', 'برج باجي مختار', 'أولاد جلال',
              'بني عباس', 'عين صالح', 'عين قزام', 'تقرت',
              'جانت', 'المغير', 'المنيعة'
            ].map((wilaya) => (
              <option key={wilaya} value={wilaya}>
                {wilaya}
              </option>
            ))}
          </select>

          <label>البلدية</label>
          <input
            name="city"
            value={form.city}
            onChange={updateForm}
            placeholder="اسم البلدية"
            required
          />

          <label>نوع مقدم التجربة</label>
          <select
            name="type"
            value={form.type}
            onChange={updateForm}
          >
            <option>عائلة</option>
            <option>طاهٍ محترف</option>
            <option>مطعم</option>
          </select>

          <div className="host-divider"></div>

          <h3>التحقق من الهوية</h3>

          <p>
            لضمان الثقة والأمان داخل مجتمع BNIN،
            نطلب من مقدمي التجارب تقديم وثيقة لإثبات الهوية.
          </p>

          <label>صورة بطاقة التعريف الوطنية</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleIdentityChange}
          />

          {identityFile && (
            <p>
              تم اختيار الصورة: {identityFile.name}
            </p>
          )}

          <p>
            في هذه النسخة التجريبية لا يتم إرسال الصورة أو حفظها.
          </p>

          <div className="host-divider"></div>

          <h3>تجربة الطعام</h3>

          <label>ما نوع التجربة التي تقدمها؟</label>
          <select
            name="experience"
            value={form.experience}
            onChange={updateForm}
            required
          >
            <option value="">اختر نوع التجربة</option>
            <option>وجبة تقليدية</option>
            <option>ورشة تعليم الطبخ</option>
            <option>تجربة ضيافة منزلية</option>
            <option>تذوق أطباق محلية</option>
            <option>تجربة أخرى</option>
          </select>

          <label>صف لنا تجربتك</label>
          <textarea
            name="description"
            value={form.description}
            onChange={updateForm}
            placeholder="أخبرنا عن الأطباق التي تقدمها وما يجعل تجربتك مميزة..."
            rows="5"
            required
          />

          {message && (
            <p className="host-note">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="host-submit"
            disabled={loading}
          >
            {loading ? 'جارٍ إرسال الطلب...' : 'إرسال طلب الانضمام ←'}
          </button>

          <p className="host-note">
            تخضع جميع الطلبات للمراجعة والتحقق قبل نشر أي تجربة على Bnin.
          </p>

               </form>
        )}
      </section>

      <footer className="host-footer">
        BNIN · نكهة الجزائر، حكاية تُعاش.
      </footer>

    </div>
  )
}

export default Host
