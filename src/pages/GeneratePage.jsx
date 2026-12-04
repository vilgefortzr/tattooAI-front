import { useEffect, useRef, useState } from 'react'
import SketchForm from '../sketch/SketchForm.jsx'
import SketchStage from '../sketch/SketchStage.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getStyles } from '../api/styles.js'
import { createSketch, saveSketch } from '../api/sketches.js'
import { generateErrorOf } from '../lib/sketchErrors.js'
import { formErrorOf } from '../lib/apiErrors.js'
import { styleMap } from '../lib/artists.js'
import './GeneratePage.css'

export default function GeneratePage() {
  const styles = useApiResource(getStyles)
  const [prompt, setPrompt] = useState('')
  const [styleId, setStyleId] = useState('')
  const [promptError, setPromptError] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [startedAt, setStartedAt] = useState(0)
  const [sketch, setSketch] = useState(null)
  const [saveState, setSaveState] = useState('idle')
  const [saveError, setSaveError] = useState(null)
  const [error, setError] = useState(null)
  const controllerRef = useRef(null)
  const promptRef = useRef(null)
  const stageRef = useRef(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  const unsaved = Boolean(sketch) && saveState !== 'saved'
  useEffect(() => {
    if (!unsaved) return undefined
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  const run = async (request) => {
    if (generating) return
    const controller = new AbortController()
    controllerRef.current = controller
    setGenerating(true)
    setStartedAt(Date.now())
    setError(null)
    stageRef.current?.scrollIntoView({ block: 'nearest' })
    try {
      const next = await createSketch(request, { signal: controller.signal })
      setSketch(next)
      setSaveState('idle')
    } catch (failure) {
      if (failure.name === 'AbortError') return
      setError({ ...generateErrorOf(failure), request })
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null
        setGenerating(false)
      }
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const text = prompt.trim()
    if (!text) {
      setPromptError('Опишіть ідею татуювання.')
      promptRef.current?.focus()
      return
    }
    setPromptError(null)
    run({ prompt: text, style: styleId ? Number(styleId) : null })
  }

  const handleSave = async () => {
    if (!sketch || generating || saveState === 'saving') return
    setSaveState('saving')
    setSaveError(null)
    try {
      setSketch(await saveSketch(sketch.id))
      setSaveState('saved')
    } catch (failure) {
      setSaveState('error')
      setSaveError(formErrorOf(failure, 'Не вдалося зберегти ескіз. Спробуйте ще раз.'))
    }
  }

  const handlePromptChange = (value) => {
    setPrompt(value)
    if (promptError && value.trim()) setPromptError(null)
  }

  const styleName = sketch ? styleMap(styles.data).get(sketch.style)?.name : null

  return (
    <div className="page generate">
      <title>Створити ескіз - tattooAI</title>
      <h1 id="generate-title" className="page-title">Створити ескіз</h1>
      <div className="generate-grid">
        <SketchForm
          prompt={prompt}
          onPromptChange={handlePromptChange}
          styleId={styleId}
          onStyleChange={setStyleId}
          styles={styles}
          promptError={promptError}
          promptRef={promptRef}
          pending={generating}
          hasSketch={Boolean(sketch)}
          onSubmit={handleSubmit}
        />
        <SketchStage
          stageRef={stageRef}
          sketch={sketch}
          styleName={styleName}
          generating={generating}
          startedAt={startedAt}
          error={error}
          onRetry={() => error && run(error.request)}
          saveState={saveState}
          saveError={saveError}
          onSave={handleSave}
          onRegenerate={() => sketch && run({ prompt: sketch.prompt, style: sketch.style })}
        />
      </div>
    </div>
  )
}
