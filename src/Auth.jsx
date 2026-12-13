

import { useState } from 'react'
import { supabase } from './supabaseClient'
import './Auth.css'

function Auth({
  onBack,
  initialAccountType = 'tourist',
  initialMode = 'login',
}) {
  const [mode, setMode] = useState(initialMode)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [language, setLanguage] = useState('ar')
  const [accountType] = useState(initialAccountType)

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })

  const updateForm = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            data: {
              full_name: form.name.trim(),
              account_type: accountType,
            },
          },
        })

        if (error) throw error

        setMessage(
          accountType === 'host'
            ? 'تم إنشاء حسابك كمضيف بنجاح. يرجى تأكيد بريدك الإلكتروني أولاً، ثم تسجيل الدخول لتقديم طلب الانضمام إلى مضيفي بنين. ستتمكن من نشر تجاربك بعد موافقة الإدارة.'
            : 'تم إنشاء حسابك كسائح بنجاح. يرجى تأكيد بريدك الإلكتروني، ثم تسجيل الدخول لاكتشاف تجارب الطعام الجزائرية وحجزها.'
        )

        setMode('login')
        setForm({
          name: '',
          email: form.email,
          password: '',
        })
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: form.email.trim(),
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
    setMessage('')
    setForm({
      name: '',
      email: '',
      password: '',
    })
  }

  const isHost = accountType === 'host'

  return (
    <div className={`auth-page ${isHost ? 'auth-host' : 'auth-tourist'}`} dir="rtl">
      <header className="auth-header">
        <a href="/" className="auth-logo">
          <img src="/bnin-logo.png" alt="BNIN" />
          BNIN
        </a>

        <button
          className="auth-back"
          onClick={onBack}
          type="button"
        >
          العودة إلى الرئيسية ←
        </button>
      </header>

      <main className="auth-container">
        <div className="auth-decoration">
          <span className="auth-kicker">WELCOME TO BNIN</span>

          <h1>
            {isHost ? (
  <>
    شارك
    <br />
    <em>نكهة منطقتك.</em>
  </>
) : (
  <>
    اكتشف
    <br />
    <em>نكهات الجزائر.</em>
  </>
)}
          </h1>

          <p>
  {isHost
    ? 'حوّل خبرتك في المطبخ الجزائري إلى تجارب أصيلة، واستقبل الزوار وشارك تراث منطقتك وكرم ضيافتك.'
    : 'اكتشف نكهات الجزائر، واحجز تجارب طعام أصيلة، وتعرّف على حكايات المطبخ الجزائري من قلب كل منطقة.'}
</p>

          <div className="auth-decoration-mark">
            <img src="/bnin-logo.png" alt="BNIN" />
          </div>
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
              {mode === 'signup'
                ? isHost
                  ? 'خطوتك الأولى نحو الانضمام إلى بنين'
                  : 'مرحباً بك في مجتمع بنين'
                : 'مرحباً بعودتك'}
            </span>

            <h2>
              {mode === 'signup'
                ? isHost
                  ? 'إنشاء حساب مضيف'
                  : 'إنشاء حساب سائح'
                : 'تسجيل الدخول'}
            </h2>

            <p className="auth-description">
              {mode === 'signup'
                ? isHost
                  ? 'أنشئ حسابك أولاً، ثم قدّم طلب الانضمام لتصبح أحد مضيفي بنين.'
                  : 'أنشئ حسابك وابدأ رحلتك لاكتشاف تجارب الطعام الجزائرية وحجزها.'
                : 'سجّل الدخول لمتابعة رحلتك وتجاربك على منصة بنين.'}
            </p>

            {message && (
              <p className="auth-message" role="status">
                {message}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <div className="auth-field">
                  <label>الاسم الكامل</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="أدخل اسمك الكامل"
                    value={form.name}
                    onChange={updateForm}
                    autoComplete="name"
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
                  autoComplete="email"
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
                  autoComplete={
                    mode === 'signup'
                      ? 'new-password'
                      : 'current-password'
                  }
                  required
                />
              </div>

              {mode === 'login' && (
                <button
                  type="button"
                  className="forgot-password"
                  onClick={() =>
                    alert('سنضيف استعادة كلمة المرور لاحقاً.')
                  }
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
                    ? 'إنشاء الحساب'
                    : 'تسجيل الدخول'}
                <span>←</span>
              </button>
            </form>

            <div className="auth-switch">
              {mode === 'signup'
                ? 'لديك حساب بالفعل؟'
                : 'ليس لديك حساب؟'}

              <button
                type="button"
                onClick={switchMode}
              >
                {mode === 'signup'
                  ? 'تسجيل الدخول'
                  : 'إنشاء حساب جديد'}
              </button>
            </div>

            {mode === 'signup' && isHost && (
              <p className="auth-description">
                إنشاء الحساب لا يعني الموافقة التلقائية على
                الانضمام. تتم مراجعة طلبك من إدارة بنين قبل
                السماح لك بنشر التجارب.
              </p>
            )}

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
