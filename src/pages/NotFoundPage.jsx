import { Link } from 'react-router'
import './NotFoundPage.css'

const defaults = {
  title: 'Сторінку не знайдено',
  lead: 'Такої адреси немає. Поверніться на головну або перегляньте майстрів студії.',
  action: { to: '/artists', label: 'До майстрів' },
}

export default function NotFoundPage({ title = defaults.title, lead = defaults.lead, action = defaults.action }) {
  return (
    <section className="page not-found" aria-labelledby="not-found-title">
      <title>{`${title} - tattooAI`}</title>
      <h1 id="not-found-title" className="page-title">{title}</h1>
      <p className="not-found-lead">{lead}</p>
      <div className="not-found-actions">
        <Link className="button button--steel" to={action.to}>{action.label}</Link>
        <Link className="button button--ghost" to="/">На головну</Link>
      </div>
    </section>
  )
}
