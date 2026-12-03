const rules = new Intl.PluralRules('uk')

export function pluralize(count, forms) {
  const category = rules.select(count)
  if (category === 'one') return forms.one
  if (category === 'few') return forms.few
  return forms.many
}

export function formatYears(count) {
  return `${count} ${pluralize(count, { one: 'рік', few: 'роки', many: 'років' })}`
}
