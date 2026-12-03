import './Pouch.css'

export default function Pouch({ as: Element = 'div', className, variant = 'sealed', children, ...rest }) {
  const classes = ['pouch', `pouch--${variant}`, className].filter(Boolean).join(' ')
  return (
    <Element className={classes} {...rest}>
      <span className="pouch-seal" aria-hidden="true" />
      {children}
    </Element>
  )
}
