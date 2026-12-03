// Business adapters keep page contracts stable; interactive controls use shadcn-vue/Reka.
import {
  defineComponent,
  h,
  computed,
  ref,
  provide,
  inject,
  watch,
  onMounted,
  Fragment,
  type VNode,
  type Component,
  type PropType,
} from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Popover, PopoverContent, PopoverTrigger, PopoverAnchor } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import {
  TabsRoot,
  TabsList,
  TabsTrigger,
  TabsContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  CollapsibleContent,
  ComboboxRoot,
  ComboboxAnchor,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxPortal,
  ComboboxContent,
  ComboboxViewport,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxEmpty,
} from 'reka-ui'
import { Input } from '@/components/ui/input'
import ZeInput from '../ZeInput.vue'
import AppDialog from '../controls/AppDialog.vue'
import InputNumber from '../controls/InputNumber.vue'
import RadioOptions from '../controls/RadioOptions.vue'
import OptionChecks from '../controls/OptionChecks.vue'
import DateInput from './UiDatePicker.vue'
import UiTree from './UiTree.vue'
import UiTreeSelect from './UiTreeSelect.vue'
import SvgIcon from '../SvgIcon.vue'
import i18n from '@/i18n'
import { MessageBox } from '@/lib/feedback'
export { UiTree, UiTreeSelect }
export const UiInput = ZeInput
export const UiInputNumber = InputNumber
export const UiDatePicker = DateInput
const booleanProps = new Set([
  'text',
  'link',
  'plain',
  'circle',
  'loading',
  'disabled',
  'multiple',
  'filterable',
  'remote',
  'clearable',
  'virtualTriggering',
  'hideOnClick',
  'appendToBody',
  'destroyOnClose',
  'showFileList',
  'autoUpload',
  'showClose',
  'closeOnClickModal',
  'closeOnPressEscape',
  'router',
  'collapse',
  'collapseTransition',
  'highlightCurrent',
  'checkStrictly',
  'lazy',
  'border',
  'underline',
  'closable',
  'showIcon',
  'required',
  'indeterminate',
  'checked',
])
const adapter = <TName extends string>(name: string, props: TName[], setup: any) =>
  defineComponent({
    name,
    inheritAttrs: false,
    props: Object.fromEntries(
      props.map((key) => [key, booleanProps.has(key) ? { type: Boolean, default: undefined } : {}]),
    ) as Record<TName, { type: PropType<any>; default?: undefined }>,
    emits: [
      'update:modelValue',
      'change',
      'confirm',
      'cancel',
      'close',
      'closed',
      'select',
      'tab-click',
      'visible-change',
    ],
    setup,
  })
const flatten = (nodes: VNode[] = []): VNode[] =>
  nodes.flatMap((node) => (node.type === Fragment ? flatten(node.children as VNode[]) : [node]))
export const UiButton = adapter(
  'UiButton',
  ['type', 'nativeType', 'text', 'link', 'plain', 'size', 'circle', 'loading', 'disabled', 'icon'],
  (p, { attrs, slots }) =>
    () =>
      h(
        Button,
        {
          ...attrs,
          type: p.nativeType || 'button',
          disabled: p.disabled || p.loading,
          'aria-busy': !!p.loading,
          variant:
            p.text || p.link
              ? 'ghost'
              : p.type === 'danger'
                ? 'destructive'
                : p.plain || !p.type || p.type === 'default'
                  ? 'outline'
                  : 'default',
          size: p.size === 'small' ? 'sm' : p.size === 'large' ? 'lg' : 'default',
        },
        () => [p.icon ? h(SvgIcon, { name: p.icon }) : slots.icon?.(), slots.default?.()],
      ),
)
export const UiTag = adapter(
  'UiTag',
  ['type', 'effect', 'size'],
  (p, { attrs, slots }) =>
    () =>
      h(
        Badge,
        {
          ...attrs,
          variant: p.type === 'danger' ? 'destructive' : p.effect === 'plain' ? 'outline' : 'secondary',
          class: ['ui-tag', attrs.class],
          'data-type': p.type,
        },
        slots,
      ),
)
export const UiCheckTag = adapter(
  'UiCheckTag',
  ['checked'],
  (p, { attrs, slots, emit }) =>
    () =>
      h(
        Button,
        {
          ...attrs,
          type: 'button',
          variant: p.checked ? 'default' : 'outline',
          'aria-pressed': !!p.checked,
          class: ['ui-check-tag', { 'is-checked': p.checked }, attrs.class],
          onClick: () => emit('change', !p.checked),
        },
        slots,
      ),
)
export const UiSwitch = adapter(
  'UiSwitch',
  ['modelValue', 'activeValue', 'inactiveValue', 'disabled', 'activeText', 'inactiveText'],
  (p, { attrs, emit }) =>
    () =>
      h(Switch, {
        ...attrs,
        disabled: p.disabled,
        modelValue: p.modelValue === (p.activeValue ?? true),
        'onUpdate:modelValue': (value: boolean) => {
          const next = value ? (p.activeValue ?? true) : (p.inactiveValue ?? false)
          emit('update:modelValue', next)
          emit('change', next)
        },
      }),
)
const groupKey = Symbol('checks')
export const UiCheckboxGroup = adapter(
  'UiCheckboxGroup',
  ['modelValue', 'options', 'disabled'],
  (p, { attrs, slots, emit }) => {
    provide(groupKey, {
      get model() {
        return p.modelValue
      },
      update: (value: any) => emit('update:modelValue', value),
    })
    return () =>
      p.options?.length
        ? h(OptionChecks, {
            ...attrs,
            modelValue: p.modelValue,
            options: p.options,
            disabled: p.disabled,
            'onUpdate:modelValue': (v: any) => emit('update:modelValue', v),
          })
        : h('div', { ...attrs, role: 'group' }, slots.default?.())
  },
)
export const UiCheckbox = adapter(
  'UiCheckbox',
  ['modelValue', 'value', 'label', 'disabled', 'indeterminate'],
  (p, { attrs, slots, emit }) => {
    const group = inject<any>(groupKey, undefined)
    return () =>
      h('label', { class: ['ui-checkbox-label', attrs.class] }, [
        h(Checkbox, {
          ...attrs,
          modelValue: p.indeterminate ? 'indeterminate' : group ? group.model?.includes(p.value) : !!p.modelValue,
          disabled: p.disabled,
          'onUpdate:modelValue': (v: any) => {
            if (group)
              group.update(
                v ? [...(group.model || []), p.value] : (group.model || []).filter((x: any) => x !== p.value),
              )
            else emit('update:modelValue', v)
            emit('change', v)
          },
        }),
        slots.default?.() || p.label,
      ])
  },
)
export const UiRadioGroup = adapter(
  'UiRadioGroup',
  ['modelValue', 'options', 'disabled'],
  (p, { attrs, emit }) =>
    () =>
      h(RadioOptions, {
        ...attrs,
        modelValue: p.modelValue,
        options: p.options || [],
        disabled: p.disabled,
        'onUpdate:modelValue': (v: any) => {
          emit('update:modelValue', v)
          emit('change', v)
        },
      }),
)
export const UiOption = defineComponent({
  name: 'UiOption',
  props: ['value', 'label', 'disabled'],
  setup: () => () => null,
})
export const UiSelect = adapter(
  'UiSelect',
  [
    'modelValue',
    'options',
    'multiple',
    'disabled',
    'placeholder',
    'filterable',
    'remote',
    'remoteMethod',
    'clearable',
    'loading',
  ],
  (p, { attrs, slots, emit }) => {
    const query = ref('')
    const options = computed(() =>
      p.options?.length
        ? p.options
        : flatten(slots.default?.())
            .filter((n) => n.props && 'value' in n.props)
            .map((n) => n.props),
    )
    const selectedLabel = (value: any) =>
      options.value.find((o: any) => o.value === value)?.label || String(value ?? '')
    watch(query, (v) => {
      if (p.remote) p.remoteMethod?.(v)
    })
    return () =>
      h(
        ComboboxRoot as Component,
        {
          modelValue: p.modelValue === '' ? undefined : p.modelValue,
          multiple: p.multiple,
          disabled: p.disabled,
          ignoreFilter: p.remote,
          'onUpdate:modelValue': (v: any) => {
            emit('update:modelValue', v ?? '')
            emit('change', v ?? '')
          },
          'onUpdate:open': (v: boolean) => emit('visible-change', v),
        },
        () => [
          h(ComboboxAnchor, { class: ['ui-select', attrs.class] }, () => [
            h(ComboboxInput, {
              ...attrs,
              class: 'ui-select-input',
              placeholder: p.placeholder,
              displayValue: selectedLabel,
              onInput: (event: Event) => (query.value = (event.target as HTMLInputElement).value),
            }),
            h(ComboboxTrigger, { 'aria-label': p.placeholder || i18n.global.t('base.selectPlaceholder') }, () => '⌄'),
            p.clearable && p.modelValue
              ? h(
                  'button',
                  {
                    type: 'button',
                    'aria-label': i18n.global.t('base.clear'),
                    onClick: () => {
                      emit('update:modelValue', p.multiple ? [] : '')
                      emit('change', p.multiple ? [] : '')
                    },
                  },
                  '×',
                )
              : null,
          ]),
          h(ComboboxPortal, {}, () =>
            h(ComboboxContent, { class: 'ui-combobox-content', position: 'popper', sideOffset: 4 }, () =>
              h(ComboboxViewport, {}, () => [
                h(ComboboxEmpty, {}, () => i18n.global.t('base.noData')),
                ...options.value.map((option: any) =>
                  h(
                    ComboboxItem,
                    {
                      value: option.value,
                      disabled: option.disabled,
                      class: 'ui-combobox-item',
                      key: String(option.value),
                    },
                    () => [h('span', option.label), h(ComboboxItemIndicator, {}, () => '✓')],
                  ),
                ),
              ]),
            ),
          ),
        ],
      )
  },
)
export { default as UiPopover } from './UiPopover.vue'
export const UiTooltip = adapter(
  'UiTooltip',
  ['content', 'placement', 'disabled'],
  (p, { attrs, slots }) =>
    () =>
      p.disabled
        ? slots.default?.()
        : h(Tooltip, {}, () => [
            h(TooltipTrigger, { asChild: true }, () => h('span', attrs, slots.default?.())),
            h(
              TooltipContent,
              { side: p.placement?.startsWith('bottom') ? 'bottom' : 'top' },
              () => p.content || slots.content?.(),
            ),
          ]),
)
export const UiDropdown = adapter(
  'UiDropdown',
  ['trigger', 'hideOnClick'],
  (_p, { attrs, slots }) =>
    () =>
      h(DropdownMenu, {}, () => [
        h(DropdownMenuTrigger, { asChild: true }, () => h('span', attrs, slots.default?.())),
        h(DropdownMenuContent, {}, () => slots.dropdown?.()),
      ]),
)
export const UiDropdownMenu = adapter(
  'UiDropdownMenu',
  [],
  (_p, { slots }) =>
    () =>
      slots.default?.(),
)
export const UiDropdownItem = adapter('UiDropdownItem', ['disabled', 'divided'], (p, { attrs, slots }) => () => [
  p.divided ? h(DropdownMenuSeparator) : null,
  h(DropdownMenuItem, { ...attrs, disabled: p.disabled }, slots),
])
export const UiPopconfirm = adapter(
  'UiPopconfirm',
  ['title', 'confirmButtonText', 'cancelButtonText', 'placement'],
  (p, { slots, emit }) =>
    () =>
      h(
        'span',
        {
          onClick: async () => {
            try {
              await MessageBox.confirm(p.title, {
                confirmButtonText: p.confirmButtonText,
                cancelButtonText: p.cancelButtonText,
              })
              emit('confirm')
            } catch {
              emit('cancel')
            }
          },
        },
        slots.reference?.(),
      ),
)
export const UiDialog = adapter(
  'UiDialog',
  ['modelValue', 'title', 'width', 'appendToBody', 'destroyOnClose'],
  (p, { attrs, slots, emit }) =>
    () =>
      h(
        AppDialog,
        {
          ...attrs,
          title: p.title,
          width: p.width,
          modelValue: p.modelValue,
          'onUpdate:modelValue': (v: boolean) => {
            emit('update:modelValue', v)
            if (!v) {
              emit('close')
              emit('closed')
            }
          },
        },
        { ...slots, title: slots.header || slots.title },
      ),
)
export const UiDrawer = adapter(
  'UiDrawer',
  ['modelValue', 'title', 'size', 'width', 'direction'],
  (p, { attrs, slots, emit }) =>
    () =>
      h(
        AppDialog,
        {
          ...attrs,
          sheet: true,
          title: p.title,
          width: p.size || p.width,
          side: p.direction === 'ltr' ? 'left' : 'right',
          modelValue: p.modelValue,
          'onUpdate:modelValue': (v: boolean) => {
            emit('update:modelValue', v)
            if (!v) {
              emit('close')
              emit('closed')
            }
          },
        },
        slots,
      ),
)
export const UiCard = adapter(
  'UiCard',
  ['header', 'shadow', 'bodyStyle'],
  (p, { attrs, slots }) =>
    () =>
      h('section', { ...attrs, class: ['ui-card', attrs.class] }, [
        p.header || slots.header ? h('header', { class: 'ui-card-header' }, slots.header?.() || p.header) : null,
        h('div', { class: 'ui-card-body', style: p.bodyStyle }, slots.default?.()),
        slots.footer?.(),
      ]),
)
export const UiIcon = adapter(
  'UiIcon',
  ['size', 'color'],
  (p, { attrs, slots }) =>
    () =>
      h(
        'span',
        {
          ...attrs,
          class: ['ui-icon', attrs.class],
          style: { fontSize: p.size ? `${p.size}px` : undefined, color: p.color },
        },
        slots.default?.(),
      ),
)
export const UiAvatar = adapter(
  'UiAvatar',
  ['size', 'src', 'shape'],
  (p, { attrs, slots }) =>
    () =>
      h(
        'span',
        {
          ...attrs,
          class: ['ui-avatar', attrs.class],
          style: {
            width: `${typeof p.size === 'number' ? p.size : 36}px`,
            height: `${typeof p.size === 'number' ? p.size : 36}px`,
            borderRadius: p.shape === 'square' ? '8px' : undefined,
          },
        },
        p.src ? h('img', { src: p.src, alt: '' }) : slots.default?.(),
      ),
)
export { default as UiImage } from './UiImage.vue'
export const UiLink = adapter(
  'UiLink',
  ['type', 'underline', 'disabled', 'href'],
  (p, { attrs, slots }) =>
    () =>
      h(
        'a',
        { ...attrs, href: p.disabled ? undefined : p.href, 'aria-disabled': p.disabled, class: 'ui-link' },
        slots.default?.(),
      ),
)
export const UiDivider = adapter(
  'UiDivider',
  ['direction'],
  (p, { attrs, slots }) =>
    () =>
      h(
        'div',
        {
          ...attrs,
          role: 'separator',
          class: ['ui-divider', p.direction === 'vertical' ? 'ui-divider-vertical' : '', attrs.class],
        },
        slots.default?.(),
      ),
)
export const UiEmpty = adapter(
  'UiEmpty',
  ['description', 'imageSize'],
  (p, { attrs, slots }) =>
    () =>
      h('div', { ...attrs, class: 'ui-empty' }, [
        slots.image?.(),
        h('p', p.description || i18n.global.t('base.noData')),
        slots.default?.(),
      ]),
)
export const UiResult = adapter(
  'UiResult',
  ['title', 'subTitle', 'icon'],
  (p, { attrs, slots }) =>
    () =>
      h('section', { ...attrs, class: 'ui-empty' }, [h('h2', p.title), h('p', p.subTitle), slots.extra?.()]),
)
export const UiAlert = adapter(
  'UiAlert',
  ['title', 'description', 'type', 'closable', 'showIcon'],
  (p, { attrs, slots }) =>
    () =>
      h(Alert, { ...attrs, variant: p.type === 'error' ? 'destructive' : 'default' }, () => [
        h(AlertTitle, {}, () => p.title),
        h(AlertDescription, {}, () => p.description || slots.default?.()),
      ]),
)
export const UiDescriptions = adapter(
  'UiDescriptions',
  ['column', 'border', 'size', 'title'],
  (p, { attrs, slots }) =>
    () =>
      h('section', attrs, [
        p.title ? h('h3', p.title) : null,
        h(
          'dl',
          { class: 'ui-descriptions', style: { gridTemplateColumns: `repeat(${p.column || 1},minmax(0,1fr))` } },
          slots.default?.(),
        ),
      ]),
)
export const UiDescriptionsItem = adapter(
  'UiDescriptionsItem',
  ['label', 'span'],
  (p, { attrs, slots }) =>
    () =>
      h(
        'div',
        { ...attrs, class: 'ui-descriptions-item', style: { gridColumn: p.span ? `span ${p.span}` : undefined } },
        [h('dt', p.label), h('dd', slots.default?.())],
      ),
)
export const UiRow = adapter(
  'UiRow',
  ['gutter'],
  (p, { attrs, slots }) =>
    () =>
      h('div', { ...attrs, class: ['ui-row', attrs.class], style: { gap: `${p.gutter || 0}px` } }, slots.default?.()),
)
export const UiCol = adapter(
  'UiCol',
  ['span', 'xs', 'sm', 'md', 'lg', 'xl'],
  (p, { attrs, slots }) =>
    () =>
      h(
        'div',
        {
          ...attrs,
          class: ['ui-col', attrs.class],
          style: { flex: `${p.span || 12} 1 0%`, minWidth: 'min(100%,300px)' },
        },
        slots.default?.(),
      ),
)
export const UiSlider = adapter(
  'UiSlider',
  ['modelValue', 'min', 'max', 'step'],
  (p, { attrs, emit }) =>
    () =>
      h('input', {
        ...attrs,
        type: 'range',
        value: p.modelValue,
        min: p.min,
        max: p.max,
        step: p.step,
        onInput: (e: Event) => emit('update:modelValue', Number((e.target as HTMLInputElement).value)),
      }),
)
export const UiBreadcrumb = adapter(
  'UiBreadcrumb',
  ['separator'],
  (_p, { attrs, slots }) =>
    () =>
      h('nav', { ...attrs, 'aria-label': 'Breadcrumb', class: ['ui-breadcrumb', attrs.class] }, slots.default?.()),
)
export const UiBreadcrumbItem = adapter(
  'UiBreadcrumbItem',
  ['to'],
  (p, { attrs, slots }) =>
    () =>
      p.to ? h(RouterLink, { ...attrs, to: p.to }, slots) : h('span', attrs, slots.default?.()),
)
const menuKey = Symbol('menu')
export const UiMenu = adapter(
  'UiMenu',
  ['defaultActive', 'collapse', 'router', 'collapseTransition'],
  (p, { attrs, slots }) => {
    provide(menuKey, p)
    return () =>
      h('nav', { ...attrs, class: ['ui-menu', { 'ui-menu--collapse': p.collapse }, attrs.class] }, slots.default?.())
  },
)
export const UiMenuItem = adapter('UiMenuItem', ['index', 'disabled'], (p, { attrs, slots, emit }) => {
  const menu = inject<any>(menuKey, {})
  const router = useRouter()
  return () =>
    h(
      'button',
      {
        ...attrs,
        type: 'button',
        class: ['ui-menu-item', { 'is-active': menu.defaultActive === p.index }, attrs.class],
        disabled: p.disabled,
        'aria-current': menu.defaultActive === p.index ? 'page' : undefined,
        onClick: () => {
          if (menu.router) router.push(p.index)
          emit('select', p.index)
        },
      },
      slots.default?.() || slots.title?.(),
    )
})
export const UiSubMenu = adapter('UiSubMenu', ['index'], (p, { attrs, slots }) => {
  const menu = inject<any>(menuKey, {})
  return () =>
    h(
      CollapsibleRoot,
      { ...attrs, defaultOpen: true, class: ['ui-sub-menu', { 'is-active': menu.defaultActive?.startsWith(p.index) }] },
      () => [
        h(CollapsibleTrigger, { class: 'ui-sub-menu__title', 'aria-label': attrs['aria-label'] }, () =>
          slots.title?.(),
        ),
        h(CollapsibleContent, { class: 'ui-sub-menu-content' }, () => slots.default?.()),
      ],
    )
})
export const UiTabs = adapter('UiTabs', ['modelValue', 'type'], (p, { attrs, slots, emit }) => () => {
  const nodes = flatten(slots.default?.())
  return h(
    TabsRoot,
    { ...attrs, modelValue: p.modelValue, 'onUpdate:modelValue': (v: any) => emit('update:modelValue', v) },
    () => [
      h(TabsList, { class: 'ui-tabs-list' }, () =>
        nodes
          .filter((n) => n.props?.name)
          .map((n) =>
            h(
              TabsTrigger,
              {
                class: 'ui-tab-trigger',
                value: n.props!.name,
                onClick: () => emit('tab-click', { props: { name: n.props!.name } }),
              },
              () => n.props!.label,
            ),
          ),
      ),
      ...nodes,
    ],
  )
})
export const UiTabPane = adapter(
  'UiTabPane',
  ['name', 'label', 'lazy'],
  (p, { attrs, slots }) =>
    () =>
      h(TabsContent, { ...attrs, value: p.name }, slots),
)
export const UiUpload = adapter(
  'UiUpload',
  ['accept', 'multiple', 'autoUpload', 'httpRequest', 'onChange', 'showFileList', 'disabled', 'action'],
  (p, { attrs, slots }) => {
    const input = ref<HTMLInputElement>()
    const busy = ref(false)
    return () =>
      h('span', attrs, [
        h('input', {
          ref: input,
          type: 'file',
          accept: p.accept,
          multiple: p.multiple,
          hidden: true,
          disabled: p.disabled || busy.value,
          onChange: async (e: Event) => {
            const target = e.target as HTMLInputElement
            try {
              busy.value = true
              for (const file of Array.from(target.files || [])) {
                p.onChange?.({ raw: file, name: file.name, size: file.size })
                if (p.autoUpload !== false) await p.httpRequest?.({ file, onSuccess: () => {}, onError: () => {} })
              }
            } finally {
              busy.value = false
              target.value = ''
            }
          },
        }),
        h(
          'span',
          {
            class: 'ui-upload-trigger',
            onClick: () => {
              if (!p.disabled && !busy.value) input.value?.click()
            },
          },
          slots.default?.(),
        ),
      ])
  },
)
