import { Link } from 'react-router'
import { TrashIcon } from '../components/Icons.jsx'
import { formatDate } from '../lib/dates.js'

export default function SketchTile({ sketch, styleName, onOpen, onDelete }) {
  const date = formatDate(sketch.created_at)

  return (
    <li className="sketch-tile">
      <button type="button" className="sketch-tile-well" onClick={onOpen} aria-haspopup="dialog">
        <img src={sketch.image} alt="" loading="lazy" decoding="async" width="1024" height="1024" />
        <span className="visually-hidden">Переглянути ескіз «{sketch.prompt.slice(0, 60)}»</span>
      </button>
      <div className="sketch-tile-body">
        <p className="sketch-tile-prompt">{sketch.prompt}</p>
        <p className="code sketch-tile-meta">
          {styleName && <span lang="en">{styleName}</span>}
          {styleName && date && <span aria-hidden="true"> · </span>}
          {date && <time dateTime={sketch.created_at}>{date}</time>}
        </p>
        <Link to={`/requests/new?sketch=${encodeURIComponent(sketch.id)}`} className="sketch-tile-use">
          Використати в заявці
        </Link>
      </div>
      <button type="button" className="sketch-tile-delete" onClick={onDelete} aria-haspopup="dialog">
        <TrashIcon />
        <span className="visually-hidden">Видалити ескіз «{sketch.prompt.slice(0, 60)}»</span>
      </button>
    </li>
  )
}
