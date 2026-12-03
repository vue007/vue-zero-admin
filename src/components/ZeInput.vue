<script setup lang="ts">
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import type { InputInstance } from './types/ui'
defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    type?: string
    clearable?: boolean
    prefixIcon?: string
    suffixIcon?: string
    showPassword?: boolean
  }>(),
  { clearable: true, type: 'text' },
)
const model = defineModel<any>()
const field = ref<any>()
const visible = ref(false)
const inputType = computed(() => (props.type === 'password' && visible.value ? 'text' : props.type))
const emit = defineEmits(['change', 'blur', 'focus', 'clear'])
function clear() {
  model.value = ''
  emit('clear')
  emit('change', '')
}
defineExpose<InputInstance>({
  focus: () => field.value?.focus(),
  blur: () => field.value?.blur(),
  select: () => field.value?.$el?.select(),
  clear,
  get input() {
    return props.type !== 'textarea' ? field.value?.$el : undefined
  },
  get textarea() {
    return props.type === 'textarea' ? field.value?.$el : undefined
  },
})
</script>
<template>
  <div class="ze-input" :class="{ 'ze-input--textarea': type === 'textarea' }">
    <slot name="prepend" />
    <span v-if="prefixIcon || $slots.prefix" class="ze-input-adornment">
      <slot name="prefix"><SvgIcon :name="prefixIcon!" /></slot>
    </span>
    <component
      :is="type === 'textarea' ? Textarea : Input"
      ref="field"
      v-model="model"
      v-bind="$attrs"
      :type="type === 'textarea' ? undefined : inputType"
      @change="emit('change', ($event.target as HTMLInputElement).value)"
      @blur="emit('blur', $event)"
      @focus="emit('focus', $event)"
    />
    <span v-if="suffixIcon || $slots.suffix" class="ze-input-adornment">
      <slot name="suffix"><SvgIcon :name="suffixIcon!" /></slot>
    </span>
    <Button
      v-if="showPassword && type === 'password'"
      type="button"
      variant="ghost"
      size="icon-sm"
      :aria-label="$t('base.showPassword')"
      @click="visible = !visible"
    >
      <SvgIcon name="el-view" />
    </Button>
    <Button
      v-if="clearable && model && !$attrs.disabled && !$attrs.readonly"
      type="button"
      variant="ghost"
      size="icon-sm"
      :aria-label="$t('base.clear')"
      @click="clear"
    >
      ×
    </Button>
    <slot name="append" />
  </div>
</template>
