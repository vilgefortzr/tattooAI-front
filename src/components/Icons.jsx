import { ArrowLeft, ArrowRight, Menu, RotateCw, X } from 'lucide-react'

const iconProps = {
  size: 24,
  strokeWidth: 2,
  strokeLinecap: 'square',
  strokeLinejoin: 'miter',
  'aria-hidden': true,
  focusable: false,
}

export function MenuIcon(props) {
  return <Menu {...iconProps} {...props} />
}

export function ArrowIcon(props) {
  return <ArrowRight {...iconProps} {...props} />
}

export function BackIcon(props) {
  return <ArrowLeft {...iconProps} {...props} />
}

export function RetryIcon(props) {
  return <RotateCw {...iconProps} size={20} {...props} />
}

export function CloseIcon(props) {
  return <X {...iconProps} {...props} />
}
