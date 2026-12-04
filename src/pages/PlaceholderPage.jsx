import { Link } from 'react-router'
import './PlaceholderPage.css'

export default function PlaceholderPage({ title, lead }) {
  return (
    <section className="placeholder-page" aria-labelledby="placeholder-title">
      <title>{`${title} - tattooAI`}</title>
      <h1 id="placeholder-title">{title}</h1>
      <p>{lead}</p>
      <Link className="button button--ghost" to="/">На головну</Link>
    </section>
  )
}
