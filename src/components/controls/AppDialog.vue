<script setup lang="ts">
import { watch } from 'vue'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'

defineOptions({ inheritAttrs: false })
const open = defineModel<boolean>({ default: false })
const props = withDefaults(
  defineProps<{
    title?: string
    sheet?: boolean
    side?: 'left' | 'right'
    width?: string
    top?: string
    busy?: boolean
    showClose?: boolean
    appendToBody?: boolean
    closeOnClickModal?: boolean
    closeOnPressEscape?: boolean
  }>(),
  { side: 'right', showClose: true, appendToBody: true, closeOnClickModal: true, closeOnPressEscape: true },
)
let opener: HTMLElement | undefined
watch(
  open,
  (value) => {
    if (value && document.activeElement instanceof HTMLElement) opener = document.activeElement
  },
  { flush: 'sync' },
)

function preventDismiss(event: Event) {
  if (props.busy) event.preventDefault()
}
function restoreFocus(event: Event) {
  if (opener?.isConnected) {
    event.preventDefault()
    opener.focus()
  }
}
</script>
<template>
  <component :is="sheet ? Sheet : Dialog" :open="open" @update:open="!busy && (open = $event)">
    <component
      :is="sheet ? SheetContent : DialogContent"
      v-bind="$attrs"
      :side="sheet ? side : undefined"
      :style="{ width, maxWidth: 'calc(100vw - 2rem)', ...(top && !sheet ? { top, translate: '-50% 0' } : {}) }"
      :class="sheet ? 'overflow-y-auto p-6' : 'max-h-[calc(100dvh-2rem)] overflow-y-auto'"
      :show-close-button="!busy && showClose"
      :portal-disabled="!appendToBody"
      :aria-describedby="undefined"
      @escape-key-down="
        (e: Event) => {
          if (!closeOnPressEscape) e.preventDefault()
          preventDismiss(e)
        }
      "
      @interact-outside="
        (e: Event) => {
          if (!closeOnClickModal) e.preventDefault()
          preventDismiss(e)
        }
      "
      @close-auto-focus="restoreFocus"
    >
      <component :is="sheet ? SheetTitle : DialogTitle" class="pr-6"><slot name="title">{{ title }}</slot></component>
      <slot />
      <slot name="footer" />
    </component>
  </component>
</template>
