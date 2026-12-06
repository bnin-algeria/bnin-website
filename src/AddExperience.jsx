

import { useState } from 'react'
import { supabase } from './supabaseClient'

function AddExperience({ onBack, experience = null }) {
    const [form, setForm] = useState(() => ({
    title: experience?.title || '',
    description: experience?.description || '',
      title_fr: experience?.title_fr || '',
  title_en: experience?.title_en || '',
  description_fr: experience?.description_fr || '',
  description_en: experience?.description_en || '',
    experience_type: experience?.experience_type || 'meal',
    wilaya: experience?.wilaya || 'سيدي بلعباس',
    city: experience?.city || '',
    price: experience?.price?.toString() || '',
    duration_minutes: experience?.duration_minutes?.toString() || '60',
    max_guests: experience?.max_guests?.toString() || '4',
    image_url: experience?.image_url || ''
  }))
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const inputStyle = {
    width: '100%',
    padding: '13px',
    border: '1px solid #deded6',
    borderRadius: '9px',
    fontSize: '14px',
    background: '#fff',
    boxSizing: 'border-box',
    outline: 'none'
  }

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    color: '#244b36',
    fontWeight: '600',
    fontSize: '14px'
  }

  const fieldStyle = {
    marginBottom: '20px',
    minWidth: 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setSuccess(false)

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        setMessage('يرجى تسجيل الدخول أولاً.')
        return
      }

      const { data: application, error: applicationError } =
        await supabase
          .from('host_applications')
          .select('id')
          .eq('user_id', user.id)
          .eq('status', 'approved')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

      if (applicationError || !application) {
        setMessage('لم نتمكن من العثور على طلب مضيف مقبول.')
        return
      }

            let error

      const experienceData = {
        title: form.title.trim(),
        description: form.description.trim(),
        title_fr: form.title_fr.trim(),
title_en: form.title_en.trim(),
description_fr: form.description_fr.trim(),
description_en: form.description_en.trim(),
        experience_type: form.experience_type,
        wilaya: form.wilaya.trim(),
        city: form.city.trim(),
        price: Number(form.price),
        duration_minutes: Number(form.duration_minutes),
        max_guests: Number(form.max_guests),
        image_url: form.image_url.trim() || null
      }

      if (experience) {
        const result = await supabase
          .from('experiences')
          .update({
            ...experienceData,
            status: 'pending'
          })
          .eq('id', experience.id)
          .eq('host_user_id', user.id)

        error = result.error
      } else {
        const result = await supabase
          .from('experiences')
          .insert({
            ...experienceData,
            host_application_id: application.id,
            host_user_id: user.id
          })

        error = result.error
      }

      if (error) {
        setMessage('حدث خطأ أثناء إضافة التجربة: ' + error.message)
            } else {
        setSuccess(true)

        if (experience) {
          setMessage('تم تحديث تجربتك بنجاح! وهي الآن قيد مراجعة الإدارة.')
        } else {
          setMessage('تم إرسال تجربتك بنجاح! وهي الآن قيد مراجعة الإدارة.')

          setForm({
            title: '',
            description: '',
            title_fr: '',
title_en: '',
description_fr: '',
description_en: '',
            experience_type: 'meal',
            wilaya: 'سيدي بلعباس',
            city: '',
            price: '',
            duration_minutes: '60',
            max_guests: '4',
            image_url: ''
          })
        }
      }
    } catch (error) {
      setMessage('حدث خطأ غير متوقع: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      dir="rtl"
      style={{
        minHeight: '100vh',
        background: '#F5F0E6',
        padding: '25px 15px 50px',
        boxSizing: 'border-box',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <div style={{
        maxWidth: '850px',
        margin: '0 auto'
      }}>

        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '25px'
        }}>
          <h2 style={{
            color: '#244b36',
            fontSize: '27px',
            letterSpacing: '2px',
            margin: 0
          }}>
            BNIN
          </h2>

          <span style={{
            color: '#657466',
            fontSize: '14px'
          }}>
            مساحة المضيف
          </span>
        </header>

        <div style={{
          background: '#fff',
          borderRadius: '18px',
          padding: '35px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.06)',
          border: '1px solid #ebe7dd'
        }}>

          <div style={{
            textAlign: 'center',
            marginBottom: '35px'
          }}>
            <h1 style={{
              color: '#244b36',
              fontSize: '26px',
              marginBottom: '12px'
            }}>
             {experience ? 'تعديل التجربة الغذائية' : 'أضف تجربتك الغذائية'}
            </h1>

            <p style={{
              color: '#777',
              fontSize: '14px',
              lineHeight: '1.8'
            }}>
              شارك ضيوفك نكهة من التراث الجزائري الأصيل.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            <div style={fieldStyle}>
              <label style={labelStyle}>عنوان التجربة</label>
              <input
                style={inputStyle}
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="مثلاً: تحضير الكسكس التقليدي"
                required
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>وصف التجربة</label>
              <textarea
                style={{
                  ...inputStyle,
                  minHeight: '120px',
                  resize: 'vertical'
                }}
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="اشرح للزوار ماذا سيعيشون خلال هذه التجربة..."
                required
              />
            </div>
{/* French translation */}
<div style={fieldStyle}>
  <label style={labelStyle}>عنوان التجربة بالفرنسية</label>
  <input
    style={inputStyle}
    name="title_fr"
    value={form.title_fr}
    onChange={handleChange}
    placeholder="Préparation du couscous traditionnel"
  />
</div>

<div style={fieldStyle}>
  <label style={labelStyle}>وصف التجربة بالفرنسية</label>
  <textarea
    style={{
      ...inputStyle,
      minHeight: '100px',
      resize: 'vertical'
    }}
    name="description_fr"
    value={form.description_fr}
    onChange={handleChange}
    placeholder="Décrivez l'expérience en français..."
  />
</div>

{/* English translation */}
<div style={fieldStyle}>
  <label style={labelStyle}>عنوان التجربة بالإنجليزية</label>
  <input
    style={inputStyle}
    name="title_en"
    value={form.title_en}
    onChange={handleChange}
    placeholder="Traditional Couscous Preparation"
  />
</div>

<div style={fieldStyle}>
  <label style={labelStyle}>وصف التجربة بالإنجليزية</label>
  <textarea
    style={{
      ...inputStyle,
      minHeight: '100px',
      resize: 'vertical'
    }}
    name="description_en"
    value={form.description_en}
    onChange={handleChange}
    placeholder="Describe the experience in English..."
  />
</div>
            <div style={fieldStyle}>
              <label style={labelStyle}>نوع التجربة</label>
              <select
                style={inputStyle}
                name="experience_type"
                value={form.experience_type}
                onChange={handleChange}
              >
                <option value="meal">وجبة تقليدية</option>
                <option value="workshop">ورشة طبخ</option>
                <option value="tasting">تذوق أطباق تقليدية</option>
              </select>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '18px'
            }}>
              <div style={fieldStyle}>
                <label style={labelStyle}>الولاية</label>
                <input
                  style={inputStyle}
                  name="wilaya"
                  value={form.wilaya}
                  onChange={handleChange}
                  required
                />
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle}>البلدية</label>
                <input
                  style={inputStyle}
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="اسم البلدية"
                  required
                />
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle}>السعر (دج للشخص)</label>
                <input
                  style={inputStyle}
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle}>مدة التجربة (بالدقائق)</label>
                <input
                  style={inputStyle}
                  type="number"
                  name="duration_minutes"
                  value={form.duration_minutes}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div style={fieldStyle}>
                <label style={labelStyle}>العدد الأقصى للضيوف</label>
                <input
                  style={inputStyle}
                  type="number"
                  name="max_guests"
                  value={form.max_guests}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>رابط صورة التجربة (اختياري)</label>
              <input
                style={inputStyle}
                type="url"
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                placeholder="https://..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                background: loading ? '#829487' : '#244b36',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: loading ? 'wait' : 'pointer',
                marginTop: '10px'
              }}
            >
              {loading
  ? 'جارٍ الحفظ...'
  : experience
  ? 'حفظ التعديلات وإرسالها للمراجعة'
  : 'إرسال التجربة للمراجعة'}
            </button>

            {message && (
              <p style={{
                marginTop: '20px',
                padding: '13px',
                borderRadius: '9px',
                background: success ? '#e8f3e9' : '#f8eeee',
                color: success ? '#244b36' : '#a33',
                textAlign: 'center',
                lineHeight: '1.8',
                fontSize: '14px'
              }}>
                {message}
              </p>
            )}

          </form>

          <div style={{
            textAlign: 'center',
            marginTop: '25px'
          }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#657466',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              العودة إلى لوحة المضيف
            </button>
          </div>

        </div>

        <p style={{
          textAlign: 'center',
          color: '#657466',
          fontSize: '12px',
          marginTop: '22px'
        }}>
          BNIN · اكتشف نكهات الجزائر
        </p>

      </div>
    </div>
  )
}

export default AddExperience
