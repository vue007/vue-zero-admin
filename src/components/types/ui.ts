import type { RuleItem } from 'async-validator'
export type FormItemRule = RuleItem & { trigger?: string | string[] }
export type TagType = 'primary' | 'success' | 'warning' | 'danger' | 'info' | ''
export type TagProps = { type?: TagType }
export type TagInstance = TagProps
export type TabsPaneContext = { props: { name?: string | number } }
export type ButtonProps = {
  type?: string
  size?: string
  text?: boolean
  plain?: boolean
  link?: boolean
  circle?: boolean
  disabled?: boolean
  loading?: boolean
  nativeType?: 'button' | 'submit' | 'reset'
}
export type Placement = string
export type Measurable = any
export type InputInstance = {
  focus(): void
  blur(): void
  select(): void
  clear(): void
  input?: HTMLInputElement
  textarea?: HTMLTextAreaElement
}

export type UploadFile = { raw?: File; name?: string; size?: number }

export type TreeNodeData = Record<string, any>
export type UploadRequestOptions = { file: File; onSuccess: (data: any) => void; onError: (error: any) => void }

export type FormRules<T extends object = Record<string, any>> = Partial<
  Record<Extract<keyof T, string>, FormItemRule[]>
>
