import { useState } from 'react'
import { fieldErrorsOf, formErrorOf } from '../lib/authErrors.js'

function validityMessage(field) {
  const { validity } = field
  if (validity.valueMissing) return 'Заповніть це поле.'
  if (validity.typeMismatch && field.type === 'email') return 'Введіть пошту у форматі name@example.com.'
  if (validity.tooShort) return `Потрібно щонайменше ${field.minLength} символів.`
  if (validity.tooLong) return 'Задовге значення.'
  if (validity.patternMismatch) return field.dataset.patternMessage || 'Перевірте формат.'
  return null
}

function namedFields(form) {
  return [...form.elements].filter((element) => element.name && element.willValidate)
}

export function useAuthForm({ check, submit, fallbackError }) {
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [pending, setPending] = useState(false)

  const messageFor = (field) => validityMessage(field) ?? check?.(field.name, field.form.elements) ?? null

  const updateField = (field) => {
    const message = messageFor(field)
    setErrors((current) => {
      if ((current[field.name] ?? null) === message) return current
      const next = { ...current }
      if (message) next[field.name] = message
      else delete next[field.name]
      return next
    })
  }

  const handleBlur = (event) => {
    const field = event.target
    if (!field.name || !field.willValidate) return
    if (field.value || errors[field.name]) updateField(field)
  }

  const handleInput = (event) => {
    const field = event.target
    if (!field.name || !field.willValidate) return
    if (errors[field.name]) updateField(field)
    namedFields(field.form)
      .filter((other) => other !== field && errors[other.name] && other.dataset.dependsOn === field.name)
      .forEach(updateField)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = namedFields(form)
    const found = Object.fromEntries(
      fields.map((field) => [field.name, messageFor(field)]).filter(([, message]) => message),
    )
    setErrors(found)
    setFormError(null)
    const firstInvalid = fields.find((field) => found[field.name])
    if (firstInvalid) {
      firstInvalid.focus()
      return
    }

    setPending(true)
    try {
      await submit(Object.fromEntries(new FormData(form)))
    } catch (error) {
      const known = fieldErrorsOf(error?.status === 400 ? error.details : null)
      const onForm = Object.fromEntries(Object.entries(known).filter(([name]) => form.elements.namedItem(name)))
      const rest = Object.entries(known).filter(([name]) => !form.elements.namedItem(name))
      setErrors(onForm)
      if (rest.length > 0) setFormError(rest[0][1])
      else if (Object.keys(onForm).length === 0) setFormError(formErrorOf(error, fallbackError))
      const target = fields.find((field) => onForm[field.name])
      target?.focus()
    } finally {
      setPending(false)
    }
  }

  return { errors, formError, pending, handleBlur, handleInput, handleSubmit }
}
