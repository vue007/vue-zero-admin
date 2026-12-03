<template>
  <div class="view-aside-page">
    <aside v-if="props.showAside && !isSmallScreen" class="page-aside" :style="{ width: asideWidthValue }">
      <div class="page-aside-content">
        <slot name="aside"></slot>
      </div>
    </aside>

    <UiDrawer
      v-if="props.showAside && isSmallScreen"
      v-model="mobileAsideOpen"
      class="aside-drawer"
      direction="ltr"
      :size="drawerSize"
      :with-header="false"
      append-to-body
    >
      <div class="aside-drawer-content">
        <slot name="aside"></slot>
      </div>
    </UiDrawer>

    <VPage class="aside-body" content-class="aside-body-content">
      <template v-if="$slots.header || (props.showAside && isSmallScreen)" #header>
        <div class="aside-page-header">
          <UiButton
            v-if="props.showAside && isSmallScreen"
            class="aside-toggle-button"
            text
            circle
            aria-label="打开侧栏"
            @click="mobileAsideOpen = true"
          >
            <svg-icon name="el-menu" />
          </UiButton>
          <slot name="header"></slot>
        </div>
      </template>

      <slot></slot>

      <template v-if="$slots['content-footer']" #content-footer>
        <slot name="content-footer"></slot>
      </template>

      <template v-if="$slots.footer" #footer>
        <slot name="footer"></slot>
      </template>
    </VPage>
  </div>
</template>

<script lang="ts" setup>
import { UiDrawer, UiButton } from '@/components/primitives'
import { useMediaQuery } from '@vueuse/core'

const props = withDefaults(
  defineProps<{
    asideWidth?: number
    showAside?: boolean
  }>(),
  {
    asideWidth: 240,
    showAside: true,
  },
)

const mobileAsideOpen = defineModel<boolean>('asideOpen', { default: false })
const isSmallScreen = useMediaQuery('(max-width: 767px)')
const asideWidthValue = computed(() => `${props.asideWidth}px`)
const drawerSize = computed(() => `${Math.min(props.asideWidth + 32, 320)}px`)
</script>

<style lang="scss" scoped>
.view-aside-page {
  display: flex;
  flex: 1 1 auto;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background-color: var(--ze-bg-color);

  #{$theme-default} {
    border: 1px solid var(--ze-border-color-extra-light);
    border-radius: var(--ze-card-radius, 8px);
    box-shadow: var(--ze-box-shadow-light);
  }

  #{$theme-argon} {
    border-radius: var(--ze-card-radius, var(--ze-border-radius-base));
    box-shadow: var(--ze-box-shadow);
  }

  .page-aside {
    flex: 0 0 auto;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    border-right: 1px solid var(--ze-border-color-lighter);

    .page-aside-content {
      box-sizing: border-box;
      height: 100%;
      min-height: 0;
      padding: 20px 16px;
      overflow: auto;
    }

    :deep(.ui-tree-node__content) {
      min-height: 32px;
      border-radius: 6px;
    }
  }

  .aside-body {
    flex: 1 1 auto;
    width: auto;
    min-width: 0;
    min-height: 0;
    overflow: hidden;

    #{$theme-argon} {
      border-radius: 0;
      box-shadow: none;
    }

    #{$theme-default} {
      border: 0;
      border-radius: 0;
      box-shadow: none;
    }

    :deep(.aside-body-content) {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      overflow: auto;
    }
  }

  .aside-page-header {
    display: flex;
    align-items: flex-start;
    width: 100%;
    min-width: 0;
  }

  .aside-toggle-button {
    flex: 0 0 auto;
    margin-right: 8px;
  }
}

.aside-drawer-content {
  box-sizing: border-box;
  height: 100%;
  padding: 20px 16px;
  overflow: auto;
}

:global(.aside-drawer .ui-drawer__body) {
  padding: 0;
}
</style>
