import { Link } from 'react-router'
import './Wordmark.css'

export default function Wordmark() {
  return (
    <Link to="/" className="wordmark" aria-label="TattooAI Studio, на головну">
      <span className="wordmark-name">TattooAI</span>
      <span className="wordmark-studio">Studio</span>
    </Link>
  )
}
