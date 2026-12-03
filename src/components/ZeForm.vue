<script setup lang="ts">
import { cloneDeep, omit, pickBy } from 'es-toolkit'
import Schema from 'async-validator'
import {
  ZE_FORM_KEY,
  ZE_MODAL_FORM_KEY,
  type ZeFormInstance,
  type ZeFormItemProp,
  type FormItemRule,
} from './types/form'
import ZeFormItem from './ZeFormItem.vue'
defineOptions({ inheritAttrs: false })
const model = defineModel<Record<string, any>>({ default: () => ({}) })
const props = withDefaults(
  defineProps<{
    items?: ZeFormItemProp[]
    rules?: Record<string, FormItemRule[]>
    inline?: boolean
    labelWidth?: string | number
    readonly?: boolean
    hidden?: boolean
  }>(),
  { items: () => [], rules: () => ({}) },
)
const emit = defineEmits(['submit'])
const initial = cloneDeep(toRaw(model.value))
const errors = reactive<Record<string, string>>({})
const registered = new Map<string, () => FormItemRule[]>()
let generation = 0
const versions = new Map<string, number>()
const items = computed(() => props.items.filter((item) => !item.hidden))
function clearValidate(fields?: string | string[]) {
  generation++
  for (const key of fields ? [fields].flat() : Object.keys(errors)) delete errors[key]
}
async function validateField(fields: string | string[]) {
  const run = generation
  await Promise.all(
    [fields].flat().map(async (prop) => {
      const version = (versions.get(prop) || 0) + 1
      versions.set(prop, version)
      // Trigger controls when a field runs validation, not its value type.
      const rules = [...(props.rules[prop] || []), ...(registered.get(prop)?.() || [])].map(
        ({ trigger: _trigger, ...rule }) => rule,
      )
      if (!rules.length) return
      try {
        await new Schema({ [prop]: rules }).validate({ ...model.value }, { firstFields: true })
        if (run === generation && versions.get(prop) === version) delete errors[prop]
      } catch (cause: any) {
        if (run === generation && versions.get(prop) === version)
          errors[prop] = cause.errors?.[0]?.message || String(cause)
      }
    }),
  )
}
async function validate(callback?: (valid: boolean, fields?: any) => void) {
  const hidden = new Set(props.items.filter((item) => item.hidden).map((item) => item.prop))
  await validateField(
    [...new Set([...Object.keys(props.rules), ...registered.keys()])].filter((key) => !hidden.has(key)),
  )
  const valid = !Object.keys(errors).length
  callback?.(valid, errors)
  if (!valid && !callback) throw { ...errors }
  return valid
}
function setFields(data?: object) {
  model.value = cloneDeep(data ?? initial)
  clearValidate()
}
function resetFields() {
  setFields()
}
const exposed: ZeFormInstance = {
  validate,
  validateField,
  clearValidate,
  setFields,
  resetFields,
  get model() {
    return model.value
  },
}
provide(
  ZE_FORM_KEY,
  reactive({
    get model() {
      return model.value
    },
    errors,
    get readonly() {
      return props.readonly
    },
    validateField,
    clearValidate,
    register(prop: string, rules: () => FormItemRule[]) {
      registered.set(prop, rules)
      return () => {
        registered.delete(prop)
      }
    },
  }),
)
watch(
  () => props.items,
  (next) => {
    for (const item of next) if (item.hidden && item.prop) delete errors[item.prop]
  },
  { deep: true },
)
const modal = inject(ZE_MODAL_FORM_KEY, undefined)
onMounted(() => {
  if (modal) modal.value = exposed
})
onBeforeUnmount(() => {
  clearValidate()
  if (modal?.value === exposed) modal.value = undefined
})
async function submit() {
  try {
    if (await validate()) emit('submit', model.value)
  } catch {
    /* errors are rendered beside fields */
  }
}
defineExpose(exposed)
</script>
<template>
  <form
    v-show="!hidden"
    class="ze-form"
    :class="{ 'ze-form--inline': inline }"
    v-bind="$attrs"
    :style="{
      '--label-width': labelWidth
        ? /^\d+$/.test(String(labelWidth))
          ? `${labelWidth}px`
          : String(labelWidth)
        : undefined,
    }"
    @submit.prevent="submit"
  >
    <slot name="title" />
    <template v-for="item in items" :key="item.prop">
      <slot :name="`item-${item.prop}`" v-bind="item">
        <ZeFormItem v-bind="item" v-model="model[item.prop!]">
          <template
            v-for="(_, name) in pickBy($slots, (_v, key) => String(key).startsWith(`item-${item.prop}#`))"
            #[String(name).split('#')[1]]="scope"
          >
            <slot :name="name" v-bind="scope || {}" />
          </template>
        </ZeFormItem>
      </slot>
    </template>
    <slot />
  </form>
</template>
