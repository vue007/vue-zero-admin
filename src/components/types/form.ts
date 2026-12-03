import type { InjectionKey, Ref } from 'vue'
import type { FormItemRule } from './ui'
export type { FormItemRule }
export const INPUT_TYPES = ['text', 'textarea', 'password'] as const
export const ENUM_TYPES = ['select', 'radio', 'checkbox', 'transfer'] as const
export const PICKER_TYPES = [
  'year',
  'years',
  'month',
  'date',
  'dates',
  'time',
  'datetime',
  'week',
  'datetimerange',
  'daterange',
  'monthrange',
] as const
export const TREE_TYPES = ['tree'] as const
export const NUMBER_TYPES = ['number'] as const
export const SWITCH_TYPES = ['switch'] as const
export const UPLOAD_TYPES = ['upload'] as const
export const TRANSFER_TYPES = ['transfer'] as const
export const FORM_ITEM_TYPES = [
  ...INPUT_TYPES,
  ...ENUM_TYPES,
  ...PICKER_TYPES,
  ...TREE_TYPES,
  ...NUMBER_TYPES,
  ...SWITCH_TYPES,
  ...UPLOAD_TYPES,
] as const
export type FormItemType = (typeof FORM_ITEM_TYPES)[number] | 'custom' | ''
export interface FieldOption {
  label: string
  value: any
  disabled?: boolean
  children?: FieldOption[]
}
export interface ZeFormItemProp {
  prop?: string
  type?: FormItemType
  label?: string
  labelT?: string
  hidden?: boolean
  disabled?: boolean
  readonly?: boolean
  options?: any
  plh?: string
  plhT?: string
  placeholder?: string
  width?: string | number
  itemClass?: any
  itemStyle?: any
  rules?: FormItemRule[]
  required?: boolean
  multiple?: boolean
  config?: Record<string, any>
  [key: string]: any
}
export interface ZeFormInstance {
  validate(callback?: (valid: boolean, fields?: any) => void): Promise<boolean>
  validateField(prop: string | string[]): Promise<void>
  clearValidate(props?: string | string[]): void
  setFields(data?: object): void
  resetFields(): void
  model: Record<string, any>
}
export type FormItemInstance = { focus(): void; blur(): void; validate(): Promise<void>; clearValidate(): void }
export type ZeFormItem = FormItemInstance
export const ZE_MODAL_FORM_KEY: InjectionKey<Ref<ZeFormInstance | undefined>> = Symbol('ZE_MODAL_FORM_KEY')
export interface FormContext {
  model: Record<string, any>
  errors: Record<string, string>
  readonly?: boolean
  validateField(prop: string): Promise<void>
  register(prop: string, rules: () => FormItemRule[]): () => void
  clearValidate(prop?: string): void
}
export const ZE_FORM_KEY: InjectionKey<FormContext> = Symbol('ZE_FORM_KEY')
