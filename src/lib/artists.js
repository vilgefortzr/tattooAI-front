export function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}

export function splitName(name) {
  const [first, ...rest] = name.trim().split(/\s+/)
  return { first, last: rest.join(' ') }
}

export function styleMap(styles) {
  return new Map((styles ?? []).map((style) => [style.id, style]))
}

export function stylesOf(artist, styleById) {
  return artist.styles.map((id) => styleById.get(id)).filter(Boolean)
}
