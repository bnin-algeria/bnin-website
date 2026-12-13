
import { useState } from 'react'
import { supabase } from './supabaseClient'
import './Auth.css'

function Auth({ onBack, initialAccountType = 'tourist' }) {
  const [mode, setMode] = useState('signup')
  const [loading, setLoading] = useState(false)
const [message, setMessage] = useState('')
  const [language, setLanguage] = useState('ar')
  const [accountType, setAccountType] = useState(initialAccountType)

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [identityType, setIdentityType] = useState('')
  const [identityFile, setIdentityFile] = useState(null)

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
      alert('حجم الصورة يجب ألا يتجاوز 5 MB.')
      e.target.value = ''
      setIdentityFile(null)
      return
    }

    setIdentityFile(file)
  }

  const handleSubmit = async (e) => {
  e.preventDefault()
  setMessage('')
  setLoading(true)

  try {
    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
  data: {
    full_name: form.name,
    account_type: accountType,
  },
},
      })

      if (error) throw error

      setMessage(
  accountType === 'host'
    ? 'تم إنشاء حسابك كمضيف بنجاح. تحقق من بريدك الإلكتروني لتأكيد التسجيل، وبعد الدخول يمكنك تقديم طلب الانضمام إلى مضيفي بنين. ستتمكن من تقديم التجارب بعد موافقة الإدارة.'
    : 'تم إنشاء حسابك كسائح بنجاح. تحقق من بريدك الإلكتروني لتأكيد التسجيل، ثم سجل الدخول لاكتشاف تجارب الطعام وحجزها.'
)
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      })

      if (error) throw error

      setMessage('تم تسجيل الدخول بنجاح!')
    }
  } catch (error) {
    setMessage(error.message)
  } finally {
    setLoading(false)
  }
}

  const switchMode = () => {
    setMode(mode === 'signup' ? 'login' : 'signup')
    setForm({ name: '', email: '', password: '' })
    setIdentityType('')
    setIdentityFile(null)
  }
  return (
    <div className="auth-page" dir="rtl">

      <header className="auth-header">
        <a href="/" className="auth-logo">
          <span>ب</span>
          BNIN
        </a>

        <button className="auth-back" onClick={onBack}>
          العودة إلى الرئيسية ←
        </button>
      </header>

      <main className="auth-container">

        <div className="auth-decoration">
          <span className="auth-kicker">WELCOME TO BNIN</span>

          <h1>
            كل رحلة
            <br />
            تبدأ <em>بحكاية.</em>
          </h1>

          <p>
            انضم إلى بنين واكتشف نكهات الجزائر
            وتجاربها الأصيلة، واصنع ذكريات
            لا تُنسى.
          </p>

          <div className="auth-decoration-mark">ب</div>
        </div>

        <div className="auth-form-area">

          <div className="auth-language">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="ar">العربية</option>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </div>

          <div className="auth-form-content">

            <span className="auth-small-title">
              {mode === 'signup' ? 'انضم إلى مجتمع بنين' : 'مرحباً بعودتك'}
            </span>

            <h2>
              {mode === 'signup' ? 'إنشاء حساب' : 'تسجيل الدخول'}
            </h2>

            <p className="auth-description">
              {mode === 'signup'
                ? 'أنشئ حسابك وابدأ اكتشاف تجارب الطعام الجزائرية.'
                : 'سجل دخولك لمتابعة رحلتك مع بنين.'}
            </p>
{message && (
  <p className="auth-message">{message}</p>
)}
            
<form onSubmit={handleSubmit}>

  {mode === 'signup' && (
    <>
      <div className="auth-field">
        <label>كيف تريد استخدام BNIN؟</label>

        <div className="account-type-options">

          <button
            type="button"
            className={accountType === 'tourist' ? 'account-type active' : 'account-type'}
            onClick={() => setAccountType('tourist')}
          >
            <strong>سائح</strong>
            <span>أريد اكتشاف التجارب وحجزها</span>
          </button>

          <button
            type="button"
            className={accountType === 'host' ? 'account-type active' : 'account-type'}
            onClick={() => setAccountType('host')}
          >
            <strong>مضيف</strong>
            <span>أريد تقديم تجارب الطعام</span>
          </button>

        </div>
      </div>
    </>
  )}

  {mode === 'signup' && (
    <div className="auth-field">
      <label>الاسم الكامل</label>

                  <input
                    type="text"
                    name="name"
                    placeholder="أدخل اسمك الكامل"
                    value={form.name}
                    onChange={updateForm}
                    required
                  />
                </div>
              )}

              <div className="auth-field">
                <label>البريد الإلكتروني</label>
                <input
                  type="email"
                  name="email"
                  placeholder="example@email.com"
                  value={form.email}
                  onChange={updateForm}
                  required
                />
              </div>

              <div className="auth-field">
                <label>كلمة المرور</label>
                <input
                  type="password"
                  name="password"
                  placeholder="أدخل كلمة المرور"
                  value={form.password}
                  onChange={updateForm}
                  minLength={6}
                  required
                />
              </div>

              {mode === 'signup' && (
                <div className="auth-identity">

                  <h3>التحقق من الهوية (اختياري)</h3>

                  <p>
                    يمكنك توثيق حسابك بإضافة بطاقة التعريف
                    الوطنية أو جواز السفر.
                  </p>

                  <div className="auth-field">
                    <label>نوع الوثيقة</label>

                    <select
                      value={identityType}
                      onChange={(e) => {
                        setIdentityType(e.target.value)
                        setIdentityFile(null)
                      }}
                    >
                      <option value="">لا أرغب في إضافة وثيقة الآن</option>
                      <option value="بطاقة التعريف الوطنية">
                        بطاقة التعريف الوطنية
                      </option>
                      <option value="جواز السفر">
                        جواز السفر
                      </option>
                    </select>
                  </div>

                  {identityType && (
                    <div className="auth-field">
                      <label>اختر صورة الوثيقة</label>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleIdentityChange}
                      />

                      {identityFile && (
                        <p>
                          تم اختيار الملف: {identityFile.name}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="auth-privacy">
                    <strong>خصوصيتك مهمة.</strong>
                    لن تظهر وثائق الهوية للزوار أو المضيفين.
                    هذه نسخة تجريبية ولا يتم فيها إرسال أو حفظ الوثيقة.
                  </p>

                </div>
              )}

              {mode === 'login' && (
                <button
                  type="button"
                  className="forgot-password"
                  onClick={() => alert('سنضيف استعادة كلمة المرور لاحقاً.')}
                >
                  نسيت كلمة المرور؟
                </button>
              )}

              <button
  type="submit"
  className="auth-submit"
  disabled={loading}
>
  {loading
    ? 'جارٍ المعالجة...'
    : mode === 'signup'
      ? 'إنشاء حساب'
      : 'تسجيل الدخول'}
  <span>←</span>
</button>
            </form>

            <div className="auth-switch">
              {mode === 'signup'
                ? 'لديك حساب بالفعل؟'
                : 'ليس لديك حساب؟'}

              <button onClick={switchMode}>
                {mode === 'signup' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
              </button>
            </div>

            <div className="auth-divider">
              <span>BNIN · ALGERIA</span>
            </div>

          </div>
        </div>

      </main>
    </div>
  )
}

export default Auth

