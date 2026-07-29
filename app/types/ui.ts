export type UiSize = 'sm' | 'md' | 'lg'

export type UiVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search'

export interface ButtonProps {
  variant?: UiVariant
  size?: UiSize
  disabled?: boolean
  loading?: boolean
  type?: 'button' | 'submit' | 'reset'
}

export interface InputProps {
  modelValue?: string
  label?: string
  id?: string
  type?: InputType
  placeholder?: string
  disabled?: boolean
  error?: string
}

export interface IconProps {
  name: string
  size?: UiSize
  label?: string
  decorative?: boolean
}

export interface PageHeaderProps {
  title: string
  subtitle?: string
  headingLevel?: 'h1' | 'h2'
}
