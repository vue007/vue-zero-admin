<script setup lang="ts">
import { isEqual } from 'es-toolkit'
import { useId } from 'vue'
import { Checkbox } from '@/components/ui/checkbox'
import type { FieldOption } from '@/components/types/form'

const model = defineModel<unknown>()
defineProps<{ options: FieldOption[]; disabled?: boolean }>()
const id = useId()
const checked = (value: unknown) => Array.isArray(model.value) && model.value.some((item) => isEqual(item, value))
function toggle(value: unknown, enabled: boolean | 'indeterminate') {
  const remaining = Array.isArray(model.value) ? model.value.filter((item) => !isEqual(item, value)) : []
  model.value = enabled === true ? [...remaining, value] : remaining
}
</script>

<template>
  <div role="group" class="grid gap-2">
    <label v-for="(option, index) in options" :key="index" :for="`${id}-${index}`" class="flex items-center gap-2">
      <Checkbox
        :id="`${id}-${index}`"
        :model-value="checked(option.value)"
        :disabled="disabled || option.disabled"
        @update:model-value="toggle(option.value, $event)"
      />
      {{ option.label }}
    </label>
  </div>
</template>
