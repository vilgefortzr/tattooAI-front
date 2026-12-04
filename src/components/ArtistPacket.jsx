import { Fragment } from 'react'
import { Link } from 'react-router'
import Pouch from './Pouch.jsx'
import { formatYears } from '../lib/plural.js'
import { initialsOf, splitName, stylesOf } from '../lib/artists.js'
import './ArtistPacket.css'

function PacketImage({ artist }) {
  if (artist.photo) {
    return (
      <img
        src={artist.photo}
        alt=""
        loading="lazy"
        decoding="async"
        width="600"
        height="800"
      />
    )
  }
  return (
    <div className="artist-photo-empty">
      <span className="artist-initials" aria-hidden="true">{initialsOf(artist.display_name)}</span>
      <span className="code">Фото скоро</span>
    </div>
  )
}

export function ArtistPacket({ artist, styleById, heading: Heading = 'h3', from, seal = true, sketchId }) {
  const styleNames = stylesOf(artist, styleById).map((style) => style.name)
  const { first, last } = splitName(artist.display_name)
  const hasImage = Boolean(artist.photo)
  return (
    <li>
      <Link to={`/artists/${artist.id}${sketchId ? `?sketch=${encodeURIComponent(sketchId)}` : ''}`} className="artist-packet" state={from === undefined ? undefined : { from }}>
        <Pouch variant={hasImage ? 'sealed' : 'draft'} seal={seal} className="artist-pouch">
          <div className="artist-photo">
            <PacketImage artist={artist} />
          </div>
          <div className="artist-label">
            <Heading className="artist-name">
              <span className="artist-name-part">{first}</span>
              {last && (
                <>
                  {' '}
                  <span className="artist-name-part">{last}</span>
                </>
              )}
            </Heading>
            <p className="code artist-years">Досвід {formatYears(artist.experience_years)}</p>
            {styleNames.length > 0 && (
              <p className="code artist-styles"><span className="visually-hidden">Стилі: </span><span lang="en">
                {styleNames.map((name, index) => (
                  <Fragment key={name}>
                    {index > 0 && ' '}
                    <span className="artist-style">
                      {name}
                      {index < styleNames.length - 1 && <span className="artist-style-sep"> ·</span>}
                    </span>
                  </Fragment>
                ))}
              </span></p>
            )}
          </div>
        </Pouch>
      </Link>
    </li>
  )
}

export function ArtistSkeletons({ count = 4, seal = true }) {
  return (
    <ul className="artist-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <Pouch variant="draft" seal={seal} className="artist-pouch artist-pouch--loading">
            <div className="artist-photo" />
            <div className="artist-label">
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line--short" />
            </div>
          </Pouch>
        </li>
      ))}
    </ul>
  )
}
