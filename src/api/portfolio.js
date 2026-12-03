import { getArtist } from './artists.js'

function interleave(lists) {
  const longest = Math.max(0, ...lists.map((list) => list.length))
  return Array.from({ length: longest }, (_, index) => lists.map((list) => list[index])).flat().filter(Boolean)
}

export async function getArtistWorks(artistIds, { signal } = {}) {
  const artists = await Promise.all(artistIds.map((id) => getArtist(id, { signal })))
  return interleave(
    artists.map((artist) =>
      (artist.works ?? [])
        .filter((work) => work.image)
        .map((work) => ({ ...work, artistId: artist.id, artistName: artist.display_name })),
    ),
  )
}
