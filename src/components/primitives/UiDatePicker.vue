<script setup lang="ts">
import { Input } from '@/components/ui/input'
defineOptions({ inheritAttrs: false })
const model = defineModel<any>()
const props = withDefaults(
  defineProps<{ type?: string; valueFormat?: string; disabled?: boolean; placeholder?: string }>(),
  { type: 'date' },
)
const range = computed(() => props.type.includes('range'))
const inputType = computed(() =>
  props.type.includes('datetime')
    ? 'datetime-local'
    : props.type.includes('month')
      ? 'month'
      : props.type === 'time'
        ? 'time'
        : props.type === 'week'
          ? 'week'
          : props.type.includes('year')
            ? 'number'
            : 'date',
)
function format(value: any) {
  if (!value) return ''
  const text =
    value instanceof Date
      ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}T${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`
      : String(value).replace(' ', 'T')
  return inputType.value === 'datetime-local'
    ? text.slice(0, 16)
    : inputType.value === 'month'
      ? text.slice(0, 7)
      : inputType.value === 'number'
        ? text.slice(0, 4)
        : inputType.value === 'date'
          ? text.slice(0, 10)
          : text
}
function update(value: string | number, index?: number) {
  const text = String(value)
  let output: any = text
  if (text && props.valueFormat) {
    output = props.valueFormat.includes('HH') ? text.replace('T', ' ') + (text.length === 16 ? ':00' : '') : text
  } else if (text) {
    output =
      inputType.value === 'time'
        ? new Date(`1970-01-01T${text}`)
        : inputType.value === 'number'
          ? new Date(`${text}-01-01T00:00:00`)
          : new Date(text)
  } else output = null
  if (index === undefined) model.value = output
  else {
    const next = Array.isArray(model.value) ? [...model.value] : ['', '']
    next[index] = output
    model.value = next
  }
}
</script>
<template>
  <div v-if="range" class="ui-date-range">
    <Input
      v-for="index in [0, 1]"
      :key="index"
      v-bind="$attrs"
      :type="inputType"
      :disabled="disabled"
      :aria-label="$t(index === 0 ? 'base.startDate' : 'base.endDate')"
      :model-value="format(model?.[index])"
      @update:model-value="update($event, index)"
    />
  </div>
  <Input
    v-else
    v-bind="$attrs"
    :type="inputType"
    :disabled="disabled"
    :placeholder="placeholder"
    :model-value="format(model)"
    @update:model-value="update($event)"
  />
</template>
