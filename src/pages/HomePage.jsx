import { useCallback } from 'react'
import Hero from '../home/Hero.jsx'
import HowItWorks from '../home/HowItWorks.jsx'
import ArtistsSection from '../home/ArtistsSection.jsx'
import StylesSection from '../home/StylesSection.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getStyles } from '../api/styles.js'
import { getArtists } from '../api/artists.js'
import { getArtistWorks } from '../api/portfolio.js'

export default function HomePage() {
  const styles = useApiResource(getStyles)
  const artists = useApiResource(getArtists)
  const artistIds = artists.data?.results.map((artist) => artist.id).join(',')
  const loadWorks = useCallback(
    ({ signal }) => (artistIds === undefined ? Promise.resolve(null) : getArtistWorks(artistIds.split(',').filter(Boolean).map(Number), { signal })),
    [artistIds],
  )
  const works = useApiResource(loadWorks)

  return (
    <>
      <title>tattooAI</title>
      <Hero works={works.data} styles={styles} />
      <HowItWorks />
      <ArtistsSection artists={artists} styles={styles} />
      <StylesSection styles={styles} />
    </>
  )
}
