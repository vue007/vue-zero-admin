<!-- <template>
  <Teleport :to="props.to" defer>
    <UiMenu
      class="layout-menu"
      :defaultActive="menu.active"
      :collapse="menu.collapse"
      @select="handleMenuSelect"
      router
    >
      <UiMenuItem index="/">
        <UiIcon><svg-icon name="el-odometer" /></UiIcon>
        <template #title>
          <span class="w-160">Dashboard</span>
        </template>
      </UiMenuItem>

      <UiSubMenu index="/doc">
        <template #title>
          <UiIcon><svg-icon name="el-cpu" /></UiIcon>
          <span>Demo</span>
        </template>
        <UiMenuItem index="/doc/icon">SvgIcon</UiMenuItem>
        <UiMenuItem index="/doc/modal">Modal</UiMenuItem>
        <UiMenuItem index="/doc/form">Form</UiMenuItem>
        <UiMenuItem index="/doc/table">Table</UiMenuItem>
        <UiMenuItem index="/doc/crud">CRUD</UiMenuItem>
      </UiSubMenu>
    </UiMenu>
  </Teleport>
</template> -->
<template>
  <Teleport :to="props.to" defer>
    <UiMenu
      class="layout-menu"
      :defaultActive="menu.active"
      :collapse="menu.collapse"
      :collapse-transition="false"
      @select="handleMenuSelect"
      router
    >
      <LayoutMenuItem v-for="item in menuList" v-bind="item" :key="item.path"></LayoutMenuItem>
    </UiMenu>
  </Teleport>
</template>

<script setup lang="tsx">
import { UiMenu, UiMenuItem, UiIcon, UiSubMenu } from '@/components/primitives'
import { useBaseStore } from '@/stores/base.module'

const LayoutMenuItem = (props) =>
  props?.children?.length ? (
    <UiSubMenu index={props.path} aria-label={props.meta?.title}>
      {{
        title: () => <LayoutMenuItemSpan {...props} />,
        default: () =>
          props.children.map((item) => (
            <LayoutMenuItem key={item.path} {...item} path={`${props.path}/${item.path}`} />
          )),
      }}
    </UiSubMenu>
  ) : (
    <UiMenuItem index={props.path} aria-label={props.meta?.title}>
      <LayoutMenuItemSpan {...props} />
    </UiMenuItem>
  )

const LayoutMenuItemSpan = (props) => (
  <>
    {props.meta?.icon ? (
      <UiIcon>
        <svg-icon name={props.meta.icon} />
      </UiIcon>
    ) : (
      <span class='menu-item-dot' aria-hidden='true' />
    )}
    <span>{props.meta?.title}</span>
  </>
)

const { t } = useI18nLocal()
const route = useRoute()
const baseStore = useBaseStore()
const { menu, setting } = baseStore
const filterVisibleMenus = (routes: any[] = []): any[] =>
  routes.filter((item) => !item.hidden).map((item) => ({ ...item, children: filterVisibleMenus(item.children) }))
const menuList = computed(() => filterVisibleMenus(menu.treeList))

const props = defineProps({
  to: { type: String, default: '#layout-aside' },
})

const handleMenuSelect = () => {}

watch(
  () => [route.path, menu.routeMeta[route.path]],
  () => {
    const currentMeta = menu.routeMeta[route.path] || route.meta
    const activeMenu = currentMeta?.activeMenu
    const path = typeof activeMenu === 'string' ? activeMenu : route.meta?.isTab ? route.matched[0].path : route.path
    menu.setActive(path)
    menu.setBreadcrumb((currentMeta?.breadcrumb || []) as string[])
  },
  { immediate: true },
)

onMounted(() => {
  setting.fetchUserInfo().then(() => {
    menu.initMenuList()
  })
})
</script>

<style lang="scss" scoped>
.layout-menu {
  --ze-menu-text-color: var(--ze-text-color-secondary);
  --ze-menu-hover-text-color: var(--ze-text-color-primary);
  --ze-menu-hover-bg-color: var(--ze-fill-color-light);

  box-sizing: border-box;
  width: 100%;
  border-right: unset;
  background-color: unset;
  margin-top: 12px;

  #{$size-large} {
    font-size: var(--ze-font-size-large);
  }
  #{$size-small} {
    font-size: var(--ze-font-size-extra-small);
  }
  :deep(.ui-menu) {
    background-color: unset;
  }

  :deep(.ui-menu-item:hover),
  :deep(.ui-sub-menu__title:hover) {
    background-color: var(--ze-menu-hover-bg-color);
    color: var(--ze-menu-hover-text-color);
  }

  :deep(.ui-sub-menu.is-active > .ui-sub-menu__title) {
    color: var(--ze-menu-active-color);
  }

  :deep(.ui-menu-item.is-active) {
    background-color: var(--ze-color-primary);
    color: #fff;
    box-shadow: 0 10px 15px rgba(var(--ze-color-primary-rgb), 0.08);
  }

  #{$theme-default} {
    --ze-menu-base-level-padding: 24px;
    --ze-menu-level-padding: 16px;
    --ze-menu-icon-width: 24px;

    margin-top: 16px;

    :deep(.ui-menu-item),
    :deep(.ui-sub-menu__title) {
      height: var(--ze-menu-item-height);
      margin: 2px 12px;
      border-radius: 4px;
      line-height: var(--ze-menu-item-height);
    }

    :deep(.ui-menu-item > .ui-icon),
    :deep(.ui-sub-menu__title > .ui-icon:not(.ui-sub-menu__icon-arrow)) {
      width: 24px;
      height: 24px;
      margin-right: 16px;
      color: inherit;
      font-size: 24px;

      svg {
        width: 24px;
        height: 24px;
      }
    }
  }

  #{$theme-argon} {
    padding: 8px;

    :deep(.ui-menu-item),
    :deep(.ui-sub-menu__title) {
      margin: 2px 0;
      border-radius: 8px;
      height: var(--ze-menu-sub-item-height);
      line-height: var(--ze-menu-sub-item-height);
    }

    :deep(.ui-menu-item > .ui-icon),
    :deep(.ui-sub-menu__title > .ui-icon:not(.ui-sub-menu__icon-arrow)) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      margin-right: 10px;
      border-radius: 8px;
      background: color-mix(in srgb, currentColor 8%, transparent);
      box-shadow: var(--ze-box-shadow-lighter);
      color: inherit;
      font-size: 18px;

      svg {
        width: 18px;
        height: 18px;
      }
    }

    :deep(.ui-sub-menu__icon-arrow) {
      top: 50%;
      right: 14px;
      width: 16px;
      height: 16px;
      margin: -8px 0 0;
      padding: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      color: inherit;
      font-size: 16px;

      svg {
        width: 16px;
        height: 16px;
      }
    }

    :deep(.ui-menu-item.is-active) {
      background: transparent;
      color: var(--ze-menu-active-color);
      box-shadow: none;

      > .ui-icon {
        background: var(--ze-color-primary);
        color: #fff;
        box-shadow: var(--ze-box-shadow-light);
      }
    }
  }

  &.ui-menu--collapse.ui-menu--collapse {
    width: 100%;
    padding: 4px;

    :deep(.ui-menu-item.ui-menu-item),
    :deep(.ui-sub-menu__title.ui-sub-menu__title) {
      justify-content: center;
      height: var(--ze-menu-item-height);
      margin: 2px 4px;
      padding: 0 !important;
      line-height: var(--ze-menu-item-height);
    }

    :deep(.ui-menu-item > .ui-icon),
    :deep(.ui-sub-menu__title > .ui-icon:not(.ui-sub-menu__icon-arrow)) {
      flex: 0 0 40px;
      width: 40px;
      height: 40px;
      margin-right: auto;
      margin-left: auto;
    }

    :deep(.menu-item-dot.menu-item-dot) {
      display: block;
      visibility: visible;
      flex: 0 0 6px;
      width: 6px;
      height: 6px;
      margin-right: auto;
      margin-left: auto;
    }

    :deep(.ui-sub-menu__icon-arrow) {
      display: none;
    }

    :deep(.ui-sub-menu.is-active > .ui-sub-menu__title > .ui-icon:not(.ui-sub-menu__icon-arrow)) {
      box-sizing: border-box;
      border: 1px solid var(--ze-color-primary);
      border-radius: var(--ze-border-radius-base);
      background: transparent;
      color: var(--ze-color-primary);
      box-shadow: none;
    }

    :deep(.ui-sub-menu.is-active > .ui-sub-menu__title > .menu-item-dot) {
      color: var(--ze-color-primary);
      box-shadow: 0 0 0 6px rgba(var(--ze-color-primary-rgb), 0.16);
    }
  }

  :deep(.menu-item-dot) {
    flex: 0 0 auto;
    width: 6px;
    height: 6px;
    margin-right: 16px;
    border-radius: 50%;
    background-color: currentColor;
    opacity: 0.82;
  }
}
</style>
