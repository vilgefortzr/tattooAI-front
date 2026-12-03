import './HowItWorks.css'

const steps = [
  {
    title: 'Опис',
    text: 'Сюжет, композиція, місце на тілі. Текстом, без знання стилів і термінів.',
    state: 'draft',
  },
  {
    title: 'Чернетка',
    text: 'AI-ескіз за кілька секунд. До 10 генерацій на день. Потрібні варіанти зберігаються в профілі.',
    state: 'draft',
  },
  {
    title: 'Майстер',
    text: 'Чернетка є лише відправною точкою. Фінальний ескіз під анатомію малює майстер студії.',
    state: 'sealed',
  },
]

export default function HowItWorks() {
  return (
    <section className="section how" aria-labelledby="how-title">
      <div className="section-head">
        <h2 id="how-title" className="section-title">генерація ескізів</h2>
      </div>
      <ol className="how-steps">
        {steps.map((step, index) => (
          <li key={step.title} className={`how-step how-step--${step.state}`}>
            <span className="how-number" aria-hidden="true">{index + 1}</span>
            <div className="how-body">
              <h3 className="how-title">{step.title}</h3>
              <p className="how-text">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
