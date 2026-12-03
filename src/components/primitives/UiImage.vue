<script setup lang="ts">
import AppDialog from '@/components/controls/AppDialog.vue'
import { Button } from '@/components/ui/button'
defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    src?: string
    fit?: string
    previewSrcList?: string[]
    initialIndex?: number
    previewTeleported?: boolean
  }>(),
  { previewSrcList: () => [], initialIndex: 0, previewTeleported: true },
)
const open = ref(false)
const index = ref(0)
function preview() {
  if (!props.previewSrcList.length) return
  index.value = props.initialIndex
  open.value = true
}
function step(direction: number) {
  index.value = (index.value + direction + props.previewSrcList.length) % props.previewSrcList.length
}
</script>
<template>
  <button
    v-if="previewSrcList.length"
    type="button"
    class="ui-image-preview-trigger"
    v-bind="$attrs"
    :aria-label="$t('base.previewImage')"
    @click.stop="preview"
  >
    <img :src="src" alt="" :style="{ objectFit: (fit as any) || 'contain', width: '100%', height: '100%' }" />
  </button>
  <img v-else v-bind="$attrs" :src="src" :style="{ objectFit: (fit as any) || 'contain' }" />
  <AppDialog
    v-model="open"
    :title="$t('base.previewImage')"
    width="min(1000px, 90vw)"
    :append-to-body="previewTeleported"
    @keydown.left="step(-1)"
    @keydown.right="step(1)"
  >
    <img
      :src="previewSrcList[index]"
      :alt="$t('base.previewImage')"
      style="width: 100%; max-height: 70vh; object-fit: contain"
    />
    <template v-if="previewSrcList.length > 1" #footer>
      <Button type="button" variant="outline" @click="step(-1)">{{ $t('base.previousImage') }}</Button>
      <Button type="button" variant="outline" @click="step(1)">{{ $t('base.nextImage') }}</Button>
    </template>
  </AppDialog>
</template>
