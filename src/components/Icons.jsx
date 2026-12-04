import { ArrowLeft, ArrowRight, Calendar, Check, ChevronDown, CircleAlert, Eye, EyeOff, Menu, Plus, RotateCw, Trash2, X } from 'lucide-react'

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

export function EyeIcon(props) {
  return <Eye {...iconProps} size={22} {...props} />
}

export function EyeOffIcon(props) {
  return <EyeOff {...iconProps} size={22} {...props} />
}

export function AlertIcon(props) {
  return <CircleAlert {...iconProps} size={18} {...props} />
}

export function ChevronIcon(props) {
  return <ChevronDown {...iconProps} size={20} {...props} />
}

export function TrashIcon(props) {
  return <Trash2 {...iconProps} size={20} {...props} />
}

export function CheckIcon(props) {
  return <Check {...iconProps} size={20} {...props} />
}

export function PlusIcon(props) {
  return <Plus {...iconProps} {...props} />
}

export function CalendarIcon(props) {
  return <Calendar {...iconProps} {...props} />
}
