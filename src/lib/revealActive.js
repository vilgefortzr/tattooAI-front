export function revealActive(list) {
  const item = list?.querySelector('[aria-current]')
  if (!item || list.scrollWidth <= list.clientWidth) return
  const box = list.getBoundingClientRect()
  const rect = item.getBoundingClientRect()
  const inset = parseFloat(getComputedStyle(list).scrollPaddingInlineStart) || 0
  if (rect.left >= box.left + inset && rect.right <= box.right - inset) return
  list.scrollTo({ left: list.scrollLeft + rect.left - box.left - inset, behavior: 'instant' })
}
