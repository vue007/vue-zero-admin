<template>
  <div>
    <header class="layout-header" :class="{ 'is-menu-collapse': menu.collapse }">
      <div class="header-left mr-auto" id="header-left">
        <div class="app-logo flex">
          <AppLogo class="w-36 h-36 lt-sm:w-28 lt-sm:h-28" />
        </div>
        <div class="app-title ml-12 flex lt-sm:hidden">Zero Admin</div>
      </div>

      <div class="header-right" id="header-right" />
    </header>

    <section class="layout-body">
      <aside class="layout-aside" :class="{ 'is-collapse': menu.collapse }">
        <div id="layout-aside-menu"></div>
        <button class="collapse-action" type="button" @click="baseStore.menu.toggleCollapse">
          <svg-icon :name="menu.collapse ? 'el-arrow-right' : 'el-arrow-left'" />
        </button>
      </aside>
      <div class="layout-page" :class="{ 'without-breadcrumb': !menu.breadcrumb.length }">
        <UiBreadcrumb v-if="menu.breadcrumb.length" class="page-breadcrumb" separator="/">
          <UiBreadcrumbItem v-for="item in menu.breadcrumb" :key="item">{{ item }}</UiBreadcrumbItem>
        </UiBreadcrumb>

        <router-view v-slot="{ route, Component: Comp }">
          <keep-alive :max="10">
            <component v-if="needKeep" :is="Comp" ref="pageRef" :key="isTab ? route.matched[0].path : route.path" />
          </keep-alive>
          <component v-if="!needKeep" :is="Comp" ref="pageRef" :key="route.path" />
        </router-view>
      </div>
    </section>
  </div>

  <LayoutActions :to="actionsPosition" />
  <LayoutMenu :to="menuPosition" />
</template>

<script setup lang="ts">
import { UiBreadcrumb, UiBreadcrumbItem } from '@/components/primitives'
import AppLogo from '@/components/AppLogo.vue'
import { useBaseStore } from '@/stores/base.module'
import { useMediaQuery, watchDebounced } from '@vueuse/core'

const { t } = useI18nLocal()
const baseStore = useBaseStore()
const { menu } = baseStore
const route = useRoute()

const isTab = computed(() => route.meta.isTab)
const needKeep = computed(() => isTab.value)
const pageRef = ref(null)

const actionsPosition = '#header-right'
const menuPosition = '#layout-aside-menu'

const isLargeScreen = useMediaQuery('(min-width: 1024px)')
watchDebounced(
  () => isLargeScreen.value,
  (val) => {
    baseStore.menu.setCollapse(!val)
  },
  { debounce: 200, maxWait: 500, immediate: true },
)

onMounted(() => {
  console.log(t('header'))
})
</script>

<style lang="scss" scoped>
$header-height: 64px;
.layout-header {
  @apply: fixed top-0 left-0 w-100vw z-10;
  @apply: flex justify-between items-center;
  background-color: var(--ze-bg-color);

  font-size: 32px;
  height: $header-height;
  box-shadow: var(--ze-box-shadow);

  padding: 0 24px 0 30px;

  @screen lt-sm {
    padding: 0 8px 0 12px;
  }
  #{$theme-argon} {
    background: transparent;
    box-shadow: none;
    color: var(--ze-text-color-primary);

    .app-title {
      filter: brightness(0) invert(1);
    }

    .header-right {
      color: inherit;

      :deep(svg) {
        color: inherit;
      }
    }
  }

  #{$theme-default} {
    border-bottom: 1px solid var(--ze-border-color-extra-light);
    box-shadow: var(--ze-box-shadow-lighter);
  }

  #{$size-large} {
    height: $header-height + 10px;
  }
  #{$size-small} {
    height: $header-height - 10px;
  }
  .app-title {
    color: var(--ze-text-color-primary);
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    white-space: nowrap;

    #{$scheme-dark} {
      color: var(--ze-text-color-primary);
    }
  }

  .header-left {
    @apply: flex-center;
  }
  .header-right {
    @apply: flex-center;
  }

  &.is-menu-collapse .app-title {
    width: 0;
    margin-left: 0;
    overflow: hidden;
    opacity: 0;
  }
}

.layout-body {
  padding-top: $header-height;
  #{$size-large} {
    padding-top: $header-height + 10px;
  }
  #{$size-small} {
    padding-top: $header-height - 10px;
  }

  @apply: flex;
  height: 100vh;
  overflow: hidden;

  background-color: $bg-color-page;

  #{$theme-argon} {
    position: relative;
    background-color: transparent;
  }

  .page-breadcrumb {
    margin: 16px 0;

    .ui-breadcrumb__item:last-child :deep(.ui-breadcrumb__inner) {
      color: var(--ze-text-color-primary);
    }

    #{$theme-argon} {
      :deep(.ui-breadcrumb__inner),
      :deep(.ui-breadcrumb__separator) {
        color: rgba(255, 255, 255, 0.75);
      }
      .ui-breadcrumb__item:last-child :deep(.ui-breadcrumb__inner) {
        color: #fff;
      }
    }
  }
}
.layout-aside {
  --layout-aside-width: 240px;
  --layout-aside-collapsed-width: 64px;

  flex: 0 0 var(--layout-aside-width);
  width: var(--layout-aside-width);
  min-width: var(--layout-aside-width);
  height: 100%;
  background-color: var(--ze-bg-color);
  border-right: 1px solid var(--ze-border-color-light);
  position: relative;
  z-index: 2;
  transition:
    width 0.2s ease,
    min-width 0.2s ease,
    flex-basis 0.2s ease;

  &.is-collapse {
    flex-basis: var(--layout-aside-collapsed-width);
    width: var(--layout-aside-collapsed-width);
    min-width: var(--layout-aside-collapsed-width);
  }

  #layout-aside-menu {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    padding-bottom: 56px;
    border-radius: inherit;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-color: var(--ze-border-color) transparent;
    scrollbar-width: thin;

    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 4px;
      background: var(--ze-border-color);
    }
  }

  #{$scheme-dark} {
    background-color: var(--ze-bg-color-page);
  }

  #{$theme-default} {
    --layout-aside-width: 256px;
    --layout-aside-collapsed-width: 72px;

    background-color: var(--ze-bg-color);
    border-right-color: var(--ze-border-color-light);
    box-shadow: var(--ze-box-shadow-lighter);
  }

  #{$theme-argon} {
    --layout-aside-width: 260px;
    --layout-aside-collapsed-width: 68px;

    background-color: var(--ze-bg-color);
    height: calc(100% - 24px);
    margin: 12px 0 12px 16px;
    border: none;
    border-radius: var(--ze-sidenav-radius, 12px);
    box-shadow: var(--ze-box-shadow);
  }

  .collapse-action {
    position: absolute;
    bottom: 52px;
    left: 100%;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 1px solid var(--ze-border-color-light);
    border-radius: 50%;
    background: var(--ze-bg-color);
    color: var(--ze-text-color-secondary);
    cursor: pointer;
    transform: translateX(calc(-50% - 4px));
    transition:
      box-shadow 0.2s ease,
      color 0.2s ease,
      background-color 0.2s ease;
    box-shadow: var(--ze-box-shadow-lighter);

    :deep(.svg-icon) {
      width: 20px;
      height: 20px;
    }

    &:hover {
      background: var(--ze-fill-color-light);
      color: var(--ze-text-color-regular);
      box-shadow: var(--ze-box-shadow-light);
    }
  }
}
.layout-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  position: relative;
  z-index: 1;

  padding: 0 24px;

  #{$theme-default} {
    padding-bottom: 24px;
  }

  #{$theme-argon} {
    padding-bottom: 12px;
  }
}
.layout-page.without-breadcrumb {
  #{$theme-argon} {
    padding-top: 12px;
  }
}
</style>

<i18n lang="yaml">
en:
  header: Header
zh-CN:
  header: 头部
</i18n>
