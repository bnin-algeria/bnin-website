
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'

const weekDays = [
  { id: 0, name: 'الأحد' },
  { id: 1, name: 'الاثنين' },
  { id: 2, name: 'الثلاثاء' },
  { id: 3, name: 'الأربعاء' },
  { id: 4, name: 'الخميس' },
  { id: 5, name: 'الجمعة' },
  { id: 6, name: 'السبت' }
]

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

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(
    experience?.image_url || null
  )

  // إعدادات أيام وساعات الاستقبال
  const [selectedDays, setSelectedDays] = useState([])

  const [schedule, setSchedule] = useState({
    start_time: '09:00',
    end_time: '17:00',
    break_start: '',
    break_end: ''
  })

  const [scheduleLoading, setScheduleLoading] = useState(
    Boolean(experience)
  )

  // نحتفظ برقم التجربة إذا حُفظت لكن تعذر حفظ جدولها
  const [savedExperienceId, setSavedExperienceId] = useState(
    experience?.id || null
  )

  const [loading, setLoading] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  // تحميل جدول الاستقبال السابق عند تعديل تجربة
  useEffect(() => {
    const loadSchedule = async () => {
      if (!experience?.id) {
        setScheduleLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('experience_availability')
        .select('*')
        .eq('experience_id', experience.id)
        .order('day_of_week')

      if (error) {
        setMessage(
          'تعذر تحميل جدول الاستقبال: ' + error.message
        )
        setSuccess(false)
        setScheduleLoading(false)
        return
      }

      if (data && data.length > 0) {
        setSelectedDays(
          data.map(item => Number(item.day_of_week))
        )

        // نستعمل إعدادات أول يوم لعرض الساعات
        setSchedule({
          start_time: data[0].start_time?.slice(0, 5) || '09:00',
          end_time: data[0].end_time?.slice(0, 5) || '17:00',
          break_start: data[0].break_start?.slice(0, 5) || '',
          break_end: data[0].break_end?.slice(0, 5) || ''
        })
      }

      setScheduleLoading(false)
    }

    loadSchedule()
  }, [experience?.id])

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

  const handleScheduleChange = (e) => {
    const { name, value } = e.target

    setSchedule(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const toggleDay = (dayId) => {
    setSelectedDays(prev =>
      prev.includes(dayId)
        ? prev.filter(day => day !== dayId)
        : [...prev, dayId].sort((a, b) => a - b)
    )
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setMessage('يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP.')
      setSuccess(false)
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('حجم الصورة يجب ألا يتجاوز 5 ميغابايت.')
      setSuccess(false)
      e.target.value = ''
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setMessage('')
    setSuccess(false)
  }

  const removeSelectedImage = () => {
    setImageFile(null)
    setImagePreview(form.image_url || null)

    const fileInput = document.getElementById('experience-image')
    if (fileInput) fileInput.value = ''
  }

  const translateText = async (text, targetLanguage) => {
    const params = new URLSearchParams({
      q: text,
      langpair: `ar|${targetLanguage}`
    })

    const response = await fetch(
      `https://api.mymemory.translated.net/get?${params.toString()}`
    )

    if (!response.ok) {
      throw new Error('تعذر الاتصال بخدمة الترجمة.')
    }

    const data = await response.json()

    if (
      data.responseStatus !== 200 ||
      !data.responseData?.translatedText
    ) {
      throw new Error('لم نتمكن من ترجمة النص.')
    }

    return data.responseData.translatedText
  }

  const handleTranslate = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      setMessage('يرجى كتابة عنوان التجربة ووصفها بالعربية أولاً.')
      setSuccess(false)
      return
    }

    setTranslating(true)
    setMessage('')
    setSuccess(false)

    try {
      const titleFr = await translateText(form.title.trim(), 'fr')
      const descriptionFr = await translateText(form.description.trim(), 'fr')
      const titleEn = await translateText(form.title.trim(), 'en')
      const descriptionEn = await translateText(form.description.trim(), 'en')

      setForm(prev => ({
        ...prev,
        title_fr: titleFr,
        description_fr: descriptionFr,
        title_en: titleEn,
        description_en: descriptionEn
      }))

      setMessage('تمت الترجمة بنجاح! راجعي النصوص قبل الحفظ.')
      setSuccess(true)
    } catch (error) {
      setMessage(error.message)
      setSuccess(false)
    } finally {
      setTranslating(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setSuccess(false)

    // التحقق من أيام الاستقبال
    if (selectedDays.length === 0) {
      setMessage('يرجى اختيار يوم استقبال واحد على الأقل.')
      return
    }

    // التحقق من ساعات الاستقبال
    if (schedule.start_time >= schedule.end_time) {
      setMessage('ساعة نهاية الاستقبال يجب أن تكون بعد ساعة البداية.')
      return
    }

    const hasBreakStart = Boolean(schedule.break_start)
    const hasBreakEnd = Boolean(schedule.break_end)

    if (hasBreakStart !== hasBreakEnd) {
      setMessage('يرجى تحديد بداية فترة الراحة ونهايتها معاً.')
      return
    }

    if (hasBreakStart) {
      if (
        schedule.break_start >= schedule.break_end ||
        schedule.break_start < schedule.start_time ||
        schedule.break_end > schedule.end_time
      ) {
        setMessage('يرجى التأكد من أن فترة الراحة تقع داخل ساعات الاستقبال.')
        return
      }
    }

    if (Number(form.price) <= 0) {
      setMessage('يرجى إدخال سعر أكبر من صفر.')
      return
    }

    if (
      Number(form.duration_minutes) <= 0 ||
      Number(form.max_guests) <= 0
    ) {
      setMessage('يرجى التأكد من مدة التجربة وعدد الضيوف.')
      return
    }

    setLoading(true)

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('يرجى تسجيل الدخول أولاً.')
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
        throw new Error('لم نتمكن من العثور على طلب مضيف مقبول.')
      }

      let imageUrl = form.image_url || null

      // رفع الصورة الجديدة إلى Supabase Storage
      if (imageFile) {
        const safeFileName = imageFile.name.replace(
          /[^a-zA-Z0-9.-]/g,
          '-'
        )

        const filePath =
          `${user.id}/${Date.now()}-${safeFileName}`

        const { error: uploadError } = await supabase.storage
          .from('experience-images')
          .upload(filePath, imageFile, {
            contentType: imageFile.type,
            upsert: false
          })

        if (uploadError) {
          throw new Error('تعذر رفع الصورة: ' + uploadError.message)
        }

        const { data: publicData } = supabase.storage
          .from('experience-images')
          .getPublicUrl(filePath)

        imageUrl = publicData.publicUrl
      }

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
        image_url: imageUrl
      }

      let experienceId = savedExperienceId

      // حفظ التجربة أو تحديثها
      if (experienceId) {
        const { data, error } = await supabase
          .from('experiences')
          .update({
            ...experienceData,
            status: 'pending'
          })
          .eq('id', experienceId)
          .eq('host_user_id', user.id)
          .select('id')
          .single()

        if (error) throw new Error(error.message)

        experienceId = data.id
      } else if (experience) {
        const { data, error } = await supabase
          .from('experiences')
          .update({
            ...experienceData,
            status: 'pending'
          })
          .eq('id', experience.id)
          .eq('host_user_id', user.id)
          .select('id')
          .single()

        if (error) throw new Error(error.message)

        experienceId = data.id
        setSavedExperienceId(experienceId)
      } else {
        const { data, error } = await supabase
          .from('experiences')
          .insert({
            ...experienceData,
            host_application_id: application.id,
            host_user_id: user.id
          })
          .select('id')
          .single()

        if (error) throw new Error(error.message)

        experienceId = data.id
        setSavedExperienceId(experienceId)
      }

      // حفظ الصورة الجديدة في حالة نجاح حفظ التجربة
      setForm(prev => ({
        ...prev,
        image_url: imageUrl || ''
      }))
      setImageFile(null)
      setImagePreview(imageUrl)

      // إعداد أيام الاستقبال
      const availabilityRows = selectedDays.map(day => ({
        experience_id: experienceId,
        day_of_week: day,
        start_time: schedule.start_time,
        end_time: schedule.end_time,
        break_start: schedule.break_start || null,
        break_end: schedule.break_end || null,
        is_active: true
      }))

      // حفظ الأيام المختارة أو تحديثها
      const { error: scheduleError } = await supabase
        .from('experience_availability')
        .upsert(availabilityRows, {
          onConflict: 'experience_id,day_of_week'
        })

      if (scheduleError) {
        throw new Error(
          'تم حفظ التجربة، لكن تعذر حفظ جدول الاستقبال. يمكنك إعادة المحاولة. التفاصيل: ' +
          scheduleError.message
        )
      }

      // حذف الأيام التي ألغت المضيفة اختيارها
      const daysToRemove = weekDays
        .filter(day => !selectedDays.includes(day.id))

      for (const day of daysToRemove) {
        const { error: deleteError } = await supabase
          .from('experience_availability')
          .delete()
          .eq('experience_id', experienceId)
          .eq('day_of_week', day.id)

        if (deleteError) {
          throw new Error(
            'تم حفظ بعض إعدادات الاستقبال، لكن تعذر حذف يوم غير مختار: ' +
            deleteError.message
          )
        }
      }

      setSuccess(true)
      setSavedExperienceId(experienceId)

      if (experience) {
        setMessage(
          'تم تحديث تجربتك وجدول الاستقبال بنجاح! التجربة الآن قيد مراجعة الإدارة.'
        )
      } else {
        setMessage(
          'تم إرسال تجربتك وجدول الاستقبال بنجاح! وهما الآن قيد مراجعة الإدارة.'
        )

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

        setImageFile(null)
        setImagePreview(null)
        setSelectedDays([])
        setSchedule({
          start_time: '09:00',
          end_time: '17:00',
          break_start: '',
          break_end: ''
        })
        setSavedExperienceId(null)
      }
    } catch (error) {
      setMessage('حدث خطأ: ' + error.message)
      setSuccess(false)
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

            <div style={{ marginBottom: '25px' }}>
              <button
                type="button"
                onClick={handleTranslate}
                disabled={translating}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: translating ? '#829487' : '#8b684b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '9px',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  cursor: translating ? 'wait' : 'pointer'
                }}
              >
                {translating
                  ? 'جارٍ ترجمة التجربة...'
                  : '✦ ترجمة تلقائية إلى الفرنسية والإنجليزية'}
              </button>

              <p style={{
                color: '#777',
                fontSize: '12px',
                lineHeight: '1.8',
                marginTop: '8px'
              }}>
                ستظهر الترجمات في الحقول أدناه، ويمكنك مراجعتها وتعديلها قبل الحفظ.
              </p>
            </div>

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
              />
            </div>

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
                  min="0.01"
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
                <label style={labelStyle}>العدد الأقصى للضيوف في الموعد</label>
                <input
                  style={inputStyle}
                  type="number"
                  name="max_guests"
                  value={form.max_guests}
                  onChange={handleChange}
                  min="1"
                  required
                />
                <p style={{
                  color: '#777',
                  fontSize: '12px',
                  lineHeight: '1.7'
                }}>
                  هذا العدد هو مجموع الضيوف المسموح به في الموعد الواحد، حتى لو جاءوا من حجوزات مختلفة.
                </p>
              </div>
            </div>

            {/* جدول أيام وساعات الاستقبال */}
            <div style={{
              background: '#f8f6f0',
              border: '1px solid #e5e0d5',
              borderRadius: '13px',
              padding: '22px',
              marginBottom: '25px'
            }}>
              <h3 style={{
                color: '#244b36',
                fontSize: '19px',
                marginTop: 0,
                marginBottom: '8px'
              }}>
                ✦ جدول استقبال الضيوف
              </h3>

              <p style={{
                color: '#777',
                fontSize: '13px',
                lineHeight: '1.8',
                marginTop: 0
              }}>
                اختاري الأيام التي تستطيعين فيها استقبال الضيوف لهذه التجربة.
                ستُطبق ساعات الاستقبال نفسها على جميع الأيام المختارة.
              </p>

              {scheduleLoading ? (
                <p style={{ color: '#777', fontSize: '14px' }}>
                  جارٍ تحميل جدول الاستقبال...
                </p>
              ) : (
                <>
                  <label style={labelStyle}>
                    أيام الاستقبال
                  </label>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))',
                    gap: '10px',
                    marginBottom: '25px'
                  }}>
                    {weekDays.map(day => {
                      const checked = selectedDays.includes(day.id)

                      return (
                        <label
                          key={day.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '12px',
                            borderRadius: '9px',
                            border: checked
                              ? '1px solid #244b36'
                              : '1px solid #deded6',
                            background: checked ? '#eaf0e9' : '#fff',
                            color: '#244b36',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: checked ? 'bold' : 'normal'
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDay(day.id)}
                            style={{
                              accentColor: '#244b36',
                              width: '16px',
                              height: '16px'
                            }}
                          />
                          {day.name}
                        </label>
                      )
                    })}
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '15px'
                  }}>
                    <div style={fieldStyle}>
                      <label style={labelStyle}>بداية الاستقبال</label>
                      <input
                        style={inputStyle}
                        type="time"
                        name="start_time"
                        value={schedule.start_time}
                        onChange={handleScheduleChange}
                        required
                      />
                    </div>

                    <div style={fieldStyle}>
                      <label style={labelStyle}>نهاية الاستقبال</label>
                      <input
                        style={inputStyle}
                        type="time"
                        name="end_time"
                        value={schedule.end_time}
                        onChange={handleScheduleChange}
                        required
                      />
                    </div>
                  </div>

                  <div style={{
                    borderTop: '1px solid #e5e0d5',
                    paddingTop: '18px',
                    marginTop: '5px'
                  }}>
                    <h4 style={{
                      color: '#244b36',
                      marginTop: 0,
                      marginBottom: '7px',
                      fontSize: '15px'
                    }}>
                      فترة الراحة (اختيارية)
                    </h4>

                    <p style={{
                      color: '#777',
                      fontSize: '12px',
                      lineHeight: '1.7'
                    }}>
                      إذا كنت لا تريدين استقبال الضيوف خلال فترة معينة، حددي بدايتها ونهايتها.
                    </p>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: '15px'
                    }}>
                      <div style={fieldStyle}>
                        <label style={labelStyle}>بداية الراحة</label>
                        <input
                          style={inputStyle}
                          type="time"
                          name="break_start"
                          value={schedule.break_start}
                          onChange={handleScheduleChange}
                        />
                      </div>

                      <div style={fieldStyle}>
                        <label style={labelStyle}>نهاية الراحة</label>
                        <input
                          style={inputStyle}
                          type="time"
                          name="break_end"
                          value={schedule.break_end}
                          onChange={handleScheduleChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{
                    background: '#fff',
                    borderRadius: '8px',
                    padding: '12px',
                    color: '#657466',
                    fontSize: '12px',
                    lineHeight: '1.8'
                  }}>
                    مثال: إذا اخترت السبت والثلاثاء، وحددت الاستقبال من 09:00 إلى 17:00 والراحة من 12:00 إلى 14:00، فسيُطبق هذا الجدول على اليومين.
                  </div>
                </>
              )}
            </div>

            {/* رفع صورة التجربة */}
            <div style={fieldStyle}>
              <label style={labelStyle}>
                صورة التجربة الحقيقية
              </label>

              <p style={{
                color: '#777',
                fontSize: '12px',
                lineHeight: '1.8',
                marginTop: 0,
                marginBottom: '10px'
              }}>
                يرجى رفع صورة حقيقية تخص تجربتك، مثل الطبق الذي تقدمه أو مكان التحضير.
                الصيغ المقبولة: JPG و PNG و WEBP، بحد أقصى 5 ميغابايت.
              </p>

              {imagePreview && (
                <div style={{
                  marginBottom: '15px',
                  textAlign: 'center'
                }}>
                  <img
                    src={imagePreview}
                    alt="معاينة صورة التجربة"
                    style={{
                      width: '100%',
                      maxHeight: '280px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      border: '1px solid #deded6'
                    }}
                  />
                </div>
              )}

              <input
                id="experience-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                style={{
                  ...inputStyle,
                  padding: '10px'
                }}
              />

              {imageFile && (
                <button
                  type="button"
                  onClick={removeSelectedImage}
                  style={{
                    marginTop: '10px',
                    background: '#f8eeee',
                    color: '#a33',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '9px 15px',
                    cursor: 'pointer'
                  }}
                >
                  إلغاء الصورة المختارة
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || translating || scheduleLoading}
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
                ? 'جارٍ حفظ التجربة وجدول الاستقبال...'
                : experience
                  ? 'حفظ التعديلات وإرسالها للمراجعة'
                  : 'إرسال التجربة وجدول الاستقبال للمراجعة'}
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


