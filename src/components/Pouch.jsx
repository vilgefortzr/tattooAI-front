import './Pouch.css'

export default function Pouch({ as: Element = 'div', className, variant = 'sealed', seal = true, children, ...rest }) {
  const classes = ['pouch', `pouch--${variant}`, !seal && 'pouch--bare', className].filter(Boolean).join(' ')
  return (
    <Element className={classes} {...rest}>
      {seal && <span className="pouch-seal" aria-hidden="true" />}
      {children}
    </Element>
  )
}
