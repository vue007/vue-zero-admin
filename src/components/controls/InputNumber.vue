<script setup lang="ts">
import { computed, ref } from 'vue'
import { Input } from '@/components/ui/input'
const model = defineModel<number | string | null>()
const props = defineProps<{ useGrouping?: boolean; locale?: string }>()
const display = computed(() =>
  model.value === null || model.value === undefined
    ? ''
    : props.useGrouping
      ? new Intl.NumberFormat(props.locale, { useGrouping: true, maximumFractionDigits: 20 }).format(
          Number(model.value),
        )
      : model.value,
)

function update(value: string | number) {
  if (value === '') {
    model.value = null
    return
  }
  const formatter = new Intl.NumberFormat(props.locale)
  const parts = formatter.formatToParts(1000.1)
  const group = parts.find((part) => part.type === 'group')?.value ?? ','
  const decimal = parts.find((part) => part.type === 'decimal')?.value ?? '.'
  const normalized = props.useGrouping ? String(value).replaceAll(group, '').replace(decimal, '.') : value
  const number = Number(normalized)
  if (Number.isFinite(number)) model.value = number
}
const field = ref<InstanceType<typeof Input>>()
defineExpose({ focus: () => field.value?.focus(), blur: () => field.value?.blur() })
</script>

<template>
  <Input
    ref="field"
    :model-value="display"
    :type="useGrouping ? 'text' : 'number'"
    step="any"
    inputmode="decimal"
    @update:model-value="update"
  />
</template>
