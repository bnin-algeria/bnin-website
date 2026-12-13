import { HOME_SECTIONS } from '../navigation'

export function HowItWorks({ labels }) {
  const sectionId = HOME_SECTIONS.HOW_IT_WORKS
  const steps = [
    { title: labels.step1Title, text: labels.step1Text },
    { title: labels.step2Title, text: labels.step2Text },
    { title: labels.step3Title, text: labels.step3Text },
  ]

  return (
    <section className="bn-section bn-how" id={sectionId} aria-labelledby={`${sectionId}-title`}>
      <div className="bn-wrap">
        <div className="bn-section__head">
          <h2 id={`${sectionId}-title`}>{labels.howTitle}</h2>
        </div>
        <ol className="bn-steps">
          {steps.map((step, index) => (
            <li key={step.title} className="bn-step">
              <span className="bn-step__num" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}