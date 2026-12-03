<script setup lang="ts">
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{ trigger?: string; width?: string | number; placement?: string }>(), {
  trigger: 'click',
})
const open = ref(false)
let closeTimer: ReturnType<typeof setTimeout> | undefined
function enter() {
  clearTimeout(closeTimer)
  if (props.trigger === 'hover') open.value = true
}
function leave() {
  if (props.trigger === 'hover') closeTimer = setTimeout(() => (open.value = false), 150)
}
onBeforeUnmount(() => clearTimeout(closeTimer))
</script>
<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <span class="ui-popover-trigger" @mouseenter="enter" @mouseleave="leave"><slot name="reference" /></span>
    </PopoverTrigger>
    <PopoverContent
      v-bind="$attrs"
      :style="{ width: typeof width === 'number' || /^\d+$/.test(String(width)) ? `${width}px` : width }"
      :side="placement?.startsWith('bottom') ? 'bottom' : 'top'"
      @mouseenter="enter"
      @mouseleave="leave"
    >
      <slot />
    </PopoverContent>
  </Popover>
</template>
