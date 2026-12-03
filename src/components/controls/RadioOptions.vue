<script setup lang="ts">
import { computed, useId } from 'vue'
import { isEqual } from 'es-toolkit'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { FieldOption } from '@/components/types/form'
const model = defineModel<unknown>()
const props = defineProps<{ options: FieldOption[]; disabled?: boolean }>()
const id = useId()
const selected = computed(() => String(props.options.findIndex((option) => isEqual(option.value, model.value))))
function select(value: unknown) {
  const option = props.options[Number(value)]
  if (option) model.value = option.value
}
</script>

<template>
  <RadioGroup :model-value="selected" :disabled="disabled" class="flex flex-wrap gap-3" @update:model-value="select">
    <label v-for="(option, index) in options" :key="index" :for="`${id}-${index}`" class="flex items-center gap-2">
      <RadioGroupItem :id="`${id}-${index}`" :value="String(index)" :disabled="option.disabled" />
      {{ option.label }}
    </label>
  </RadioGroup>
</template>
