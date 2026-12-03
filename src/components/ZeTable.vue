<script setup lang="tsx">
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell, TableEmpty } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover, PopoverContent, PopoverAnchor } from '@/components/ui/popover'
import { ChevronDown, ChevronRight } from 'lucide-vue-next'
import { tableColumnsKey, type ZeTableColumn, type TableSlotColumn } from './types/table'
import { shallowReactive, type VNodeChild } from 'vue'
defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    data?: any[]
    columns?: ZeTableColumn<any>[]
    loading?: boolean
    filterColVR?: any
    defaultExpandAll?: boolean
    rowKey?: string | ((row: any) => string)
    treeProps?: { children?: string }
    showHeader?: boolean
    stripe?: boolean
    border?: boolean
    maxHeight?: string | number
    rowClassName?: any
  }>(),
  { data: () => [], columns: () => [], showHeader: true, maxHeight: '62vh' },
)
const emit = defineEmits(['selection-change', 'row-click', 'current-change', 'sort-change', 'expand-change'])
const slots = useSlots()
const registered = shallowReactive(new Set<TableSlotColumn>())
provide(tableColumnsKey, (column) => {
  registered.add(column)
  return () => registered.delete(column)
})
const columns = computed(() =>
  [...props.columns.map((config) => ({ config, slots: undefined })), ...registered]
    .filter((col) => !col.config.hidden)
    .map((col, index) => ({ ...col, id: String(col.config.prop ?? col.config.type ?? col.config.label ?? index) })),
)
const hidden = ref<string[]>([])
const visible = computed(() =>
  columns.value.filter((col) => col.config.fixed !== undefined || !hidden.value.includes(col.id)),
)
const expanded = ref(new Set<any>())
const collapsed = ref(new Set<any>())
const selection = ref<any[]>([])
const current = ref<any>()
const key = (row: any) => (typeof props.rowKey === 'function' ? props.rowKey(row) : (row[props.rowKey || 'id'] ?? row))
const children = (row: any) => row[props.treeProps?.children || 'children'] || []
const isExpanded = (row: any) =>
  props.defaultExpandAll ? !collapsed.value.has(key(row)) : expanded.value.has(key(row))
const sort = ref<{ prop: string; order: 'ascending' | 'descending' }>()
function orderRows(rows: any[]) {
  if (!sort.value) return rows
  const { prop, order } = sort.value
  return [...rows].sort(
    (a, b) =>
      String(a[prop] ?? '').localeCompare(String(b[prop] ?? ''), undefined, { numeric: true }) *
      (order === 'ascending' ? 1 : -1),
  )
}
const rows = computed(() => {
  const walk = (data: any[], depth = 0): { row: any; depth: number }[] =>
    orderRows(data).flatMap((row) => [
      { row, depth },
      ...(children(row).length && isExpanded(row) ? walk(children(row), depth + 1) : []),
    ])
  return walk(props.data)
})
function toggleRowExpansion(row: any, status = !isExpanded(row)) {
  if (status) {
    expanded.value.add(key(row))
    collapsed.value.delete(key(row))
  } else {
    expanded.value.delete(key(row))
    collapsed.value.add(key(row))
  }
  emit('expand-change', row, status)
}
function toggleAllExpansion() {
  const all: any[] = []
  const walk = (data: any[]) =>
    data.forEach((row) => {
      if (children(row).length) {
        all.push(row)
        walk(children(row))
      }
    })
  walk(props.data)
  const next = !all.every(isExpanded)
  all.forEach((row) => toggleRowExpansion(row, next))
}
function toggleRowSelection(row: any, selected = !selection.value.some((item) => key(item) === key(row))) {
  selection.value = selection.value.filter((item) => key(item) !== key(row))
  if (selected) selection.value.push(row)
  emit('selection-change', selection.value)
}
function clearSelection() {
  selection.value = []
  emit('selection-change', [])
}
function setCurrentRow(row: any) {
  current.value = row
  emit('current-change', row)
}
function changeSort(column: ZeTableColumn<any>) {
  if (!column.prop) return
  const order =
    sort.value?.prop !== column.prop ? 'ascending' : sort.value?.order === 'ascending' ? 'descending' : undefined
  sort.value = order ? { prop: column.prop, order } : undefined
  emit('sort-change', { column, prop: column.prop, order: order ?? null })
}
watch(
  () => props.data,
  () => {
    const next = selection.value.filter((row) => props.data.some((item) => key(item) === key(row)))
    if (next.length !== selection.value.length) {
      selection.value = next
      emit('selection-change', next)
    }
  },
)
const settingsOpen = ref(false)
watchEffect((onCleanup) => {
  const element = props.filterColVR?.$el ?? props.filterColVR
  if (element instanceof HTMLElement) {
    const click = () => (settingsOpen.value = !settingsOpen.value)
    element.addEventListener('click', click)
    onCleanup(() => element.removeEventListener('click', click))
  }
})
const RenderSlot = defineComponent({
  props: { render: { type: Function as PropType<() => VNodeChild>, required: true } },
  setup: (p) => () => p.render(),
})
function colStyle(col: (typeof columns.value)[number]) {
  const size = (v: any) => (typeof v === 'number' ? `${v}px` : v)
  return {
    width: size(col.config.width),
    minWidth: size(col.config.minWidth),
    textAlign: col.config.align as any,
    position: col.config.fixed !== undefined ? ('sticky' as const) : undefined,
    left: col.config.fixed === 'right' ? undefined : col.config.fixed !== undefined ? '0' : undefined,
    right: col.config.fixed === 'right' ? '0' : undefined,
    zIndex: col.config.fixed !== undefined ? 1 : undefined,
    background: col.config.fixed !== undefined ? 'var(--card)' : undefined,
  }
}
defineExpose({
  toggleAllExpansion,
  toggleRowExpansion,
  toggleRowSelection,
  clearSelection,
  getSelectionRows: () => selection.value,
  setCurrentRow,
  doLayout: () => {},
  clearSort: () => (sort.value = undefined),
})
</script>
<template>
  <div class="ze-table" :aria-busy="loading">
    <slot />
    <slot name="header" />
    <slot name="prepend" />
    <Popover v-if="filterColVR" v-model:open="settingsOpen">
      <PopoverAnchor :reference="filterColVR?.$el || filterColVR" />
      <PopoverContent class="grid gap-2">
        <span>{{ $t('base.columns') }}</span>
        <label v-for="column in columns" :key="column.id" class="ui-checkbox-label">
          <Checkbox
            :model-value="!hidden.includes(column.id)"
            :disabled="column.config.fixed !== undefined"
            @update:model-value="hidden = $event ? hidden.filter((id) => id !== column.id) : [...hidden, column.id]"
          />
          {{ column.config.label }}
        </label>
      </PopoverContent>
    </Popover>
    <div class="ze-table-scroll" :style="{ maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }">
      <Table :class="{ 'ze-table-striped': stripe }" v-bind="$attrs">
        <TableHeader v-if="showHeader">
          <TableRow>
            <TableHead
              v-for="column in visible"
              :key="column.id"
              :style="colStyle(column)"
              :aria-sort="sort && sort.prop === column.config.prop ? sort.order : undefined"
            >
              <Checkbox
                v-if="column.config.type === 'selection'"
                :model-value="!!data.length && data.every((row) => selection.some((item) => key(item) === key(row)))"
                :aria-label="$t('base.selectAll')"
                @update:model-value="data.forEach((row) => toggleRowSelection(row, $event === true))"
              />
              <RenderSlot
                v-else-if="column.slots?.header"
                :render="() => column.slots?.header?.({ column: column.config })"
              />
              <Button
                v-else-if="column.config.sortable"
                type="button"
                variant="ghost"
                size="sm"
                @click="changeSort(column.config)"
              >
                {{ column.config.label }} ↕
              </Button>
              <template v-else>{{ column.config.label }}</template>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableEmpty v-if="!rows.length" :colspan="Math.max(visible.length, 1)">
            <slot name="empty">{{ $t(loading ? 'base.loading' : 'base.noData') }}</slot>
          </TableEmpty>
          <TableRow
            v-for="({ row, depth }, index) in rows"
            :key="key(row)"
            :data-state="selection.some((item) => key(item) === key(row)) ? 'selected' : undefined"
            @click="
              emit('row-click', row);
              setCurrentRow(row)
            "
          >
            <TableCell v-for="(column, colIndex) in visible" :key="column.id" :style="colStyle(column)">
              <div class="ze-table-cell" :style="{ paddingLeft: colIndex === 0 ? `${depth * 20}px` : undefined }">
                <Button
                  v-if="colIndex === 0 && children(row).length"
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  :aria-expanded="isExpanded(row)"
                  :aria-label="$t('base.expand')"
                  @click.stop="toggleRowExpansion(row)"
                >
                  <ChevronDown v-if="isExpanded(row)" />
                  <ChevronRight v-else />
                </Button>
                <Checkbox
                  v-if="column.config.type === 'selection'"
                  :model-value="selection.some((item) => key(item) === key(row))"
                  :disabled="column.config.selectable && !column.config.selectable(row, index)"
                  :aria-label="$t('base.selectRow', { number: index + 1 })"
                  @update:model-value="toggleRowSelection(row, $event === true)"
                />
                <template v-else-if="column.config.type === 'index'">{{ index + 1 }}</template>
                <slot v-else :name="`col-${column.config.prop}`" :row="row" :index="index">
                  <RenderSlot
                    v-if="column.slots?.default"
                    :render="() => column.slots?.default?.({ row, $index: index, index, column: column.config })"
                  />
                  <template v-else>
                    {{
                      column.config.formatter
                        ? column.config.formatter(row, column.config, row[column.config.prop!], index)
                        : row[column.config.prop!]
                    }}
                  </template>
                </slot>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
    <slot name="footer" />
  </div>
</template>
