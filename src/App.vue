<template>
  <TooltipProvider :delay-duration="200">
    <div class="app-root">
      <LayoutBackground />
      <component :is="currentLayout" />
    </div>
    <FeedbackHost />
    <Toaster rich-colors />
  </TooltipProvider>
</template>

<script setup lang="ts">
import './styles/theme/index.scss'

import { useBaseStore } from './stores/base.module'
import { applyThemeColor, applyThemeSurface, getThemeSurfaceFallback } from './styles/theme/theme-colors'

import BaseLayout from './layouts/BaseLayout.vue'
import BlankLayout from './layouts/BlankLayout.vue'
import LayoutBackground from './layouts/_views/LayoutBackground.vue'

import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'
import FeedbackHost from '@/components/FeedbackHost.vue'
import './styles/ui.css'
import './styles/components.scss'
import { useMediaQuery, watchImmediate } from '@vueuse/core'

const route = useRoute()
const baseStore = useBaseStore()
const { setting } = baseStore
const i18n = useI18n()

// # switch layout
const currentLayout = shallowRef(BaseLayout)
const layouts = { base: BaseLayout, blank: BlankLayout }
watchEffect(() => {
  const layoutName: string = route.meta?.layout as string
  currentLayout.value = layouts[layoutName || 'blank']
})

// # switch lang
watchEffect(() => (i18n.locale.value = setting.local))

// # switch color scheme
const scheme = computed(() => setting.scheme)
const systemScheme = computed(() => {
  return useMediaQuery('(prefers-color-scheme: dark)').value ? 'dark' : 'light'
})
const resolvedScheme = computed(() => (scheme.value === 'auto' ? systemScheme.value : scheme.value))

// - switch by user
watchImmediate(
  () => scheme.value,
  () => {
    if (scheme.value === 'auto') document.documentElement.setAttribute('data-scheme', systemScheme.value)
    else document.documentElement.setAttribute('data-scheme', scheme.value)
  },
)
// - auto switch by system
watchImmediate(systemScheme, () => {
  if (scheme.value !== 'auto') return
  document.documentElement.setAttribute('data-scheme', systemScheme.value)
})

// # switch visual theme (independent from the light/dark color scheme)
watchImmediate(
  () => setting.theme,
  (theme) => document.documentElement.setAttribute('data-theme', theme),
)

// # switch primary color (independent from visual theme and color scheme)
watchImmediate(
  () => [setting.themeColor, resolvedScheme.value] as const,
  ([themeColor, currentScheme]) => applyThemeColor(themeColor, currentScheme),
)

watchImmediate(
  () => [setting.themeSurface, setting.theme, resolvedScheme.value] as const,
  ([themeSurface, theme, currentScheme]) =>
    applyThemeSurface(themeSurface || getThemeSurfaceFallback(theme, currentScheme), currentScheme),
)

watchImmediate(
  () => setting.size,
  (val) => document.documentElement.setAttribute('data-size', val),
)
</script>

<style lang="scss" scoped>
.app-root {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 100%;
}

:global(html) {
  font-family: var(--ze-font-family);
  width: 100vw;
  height: 100vh;
}
</style>
