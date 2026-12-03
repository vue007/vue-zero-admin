<script setup lang="ts">
import { ZE_FORM_KEY, type ZeFormItemProp } from './types/form'
import { inferPropFromModelUpdate } from '@/utils/infer-model-prop'
import ZeInput from './ZeInput.vue'
import {
  UiSelect,
  UiSwitch,
  UiCheckbox,
  UiTreeSelect,
  UiDatePicker,
  UiInputNumber,
  UiRadioGroup,
  UiCheckboxGroup,
} from './primitives'
import { omit } from 'es-toolkit'
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ZeFormItemProp>(), { type: '', options: () => [] })
const model = defineModel<any>()
const attrs = useAttrs()
const { t } = useI18n()
const context = inject(ZE_FORM_KEY, undefined)
const prop = computed(() => props.prop || inferPropFromModelUpdate(attrs['onUpdate:modelValue']))
const id = `field-${useId()}`
const error = computed(() => (prop.value ? context?.errors[prop.value] : undefined))
const field = ref<any>()
const component = computed<any>(() => {
  if (['text', 'textarea', 'password'].includes(props.type)) return ZeInput
  if (['number'].includes(props.type)) return UiInputNumber
  if (props.type === 'tree') return UiTreeSelect
  if (props.type === 'switch') return UiSwitch
  if (props.type === 'select') return UiSelect
  if (props.type === 'radio') return UiRadioGroup
  if (props.type === 'checkbox' || props.type === 'transfer')
    return props.options?.length ? UiCheckboxGroup : UiCheckbox
  if (
    [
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
    ].includes(props.type)
  )
    return UiDatePicker
  return undefined
})
const placeholder = computed(
  () =>
    props.placeholder ||
    props.plh ||
    (props.plhT
      ? t(props.plhT)
      : t(props.type === 'select' || props.type === 'tree' ? 'base.selectPlaceholder' : 'base.inputPlaceholder')),
)
const bind = computed(() => ({
  ...omit(props, ['prop', 'label', 'labelT', 'itemClass', 'itemStyle', 'hidden', 'rules', 'required', 'width']),
  ...attrs,
  id,
  disabled: props.disabled || context?.readonly,
  placeholder: placeholder.value,
  'aria-invalid': !!error.value,
  'aria-describedby': error.value ? `${id}-error` : undefined,
}))
async function validate() {
  if (prop.value) await context?.validateField(prop.value)
}
watch(model, () => {
  if (error.value) void validate()
})
let unregister: (() => void) | undefined
watch(
  prop,
  (key) => {
    unregister?.()
    if (key)
      unregister = context?.register(key, () => [
        ...(props.rules || []),
        ...(props.required ? [{ required: true }] : []),
      ])
  },
  { immediate: true },
)
onBeforeUnmount(() => unregister?.())
defineExpose({
  focus: () => field.value?.focus(),
  blur: () => field.value?.blur(),
  validate,
  clearValidate: () => context?.clearValidate(prop.value),
})
</script>
<template>
  <div v-if="!hidden" class="ze-form-item" :class="[itemClass, { 'is-invalid': !!error }]" :style="itemStyle">
    <label v-if="label || labelT || $slots.label" :for="id">
      <slot name="label">
        {{ labelT ? t(labelT) : label }}
        <span v-if="required" aria-hidden="true">*</span>
      </slot>
    </label>
    <div class="ze-form-item-control">
      <component v-if="component" :is="component" ref="field" v-model="model" v-bind="bind" @blur="validate">
        <template v-for="(_, name) in $slots" #[name]="scope"><slot :name="name" v-bind="scope || {}" /></template>
      </component>
      <slot v-else v-bind="bind" :model-value="model" :update="(v: any) => (model = v)" />
      <small v-if="error" :id="`${id}-error`" class="field-error" role="alert">
        <slot name="error" :error="error">{{ error }}</slot>
      </small>
    </div>
  </div>
</template>
