<script setup lang="tsx">
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronRight } from 'lucide-vue-next'
defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    data?: any[]
    nodeKey?: string
    props?: { label?: string; children?: string; disabled?: string }
    showCheckbox?: boolean
    checkStrictly?: boolean
    defaultCheckedKeys?: any[]
    defaultExpandAll?: boolean
    filterNodeMethod?: (query: string, data: any) => boolean
    highlightCurrent?: boolean
    expandOnClickNode?: boolean
  }>(),
  {
    data: () => [],
    nodeKey: 'id',
    props: () => ({ label: 'label', children: 'children' }),
    defaultCheckedKeys: () => [],
  },
)
const emit = defineEmits(['check-change', 'check', 'node-click'])
const checked = ref<any[]>([])
const current = ref<any>()
const query = ref('')
const nodesMap = reactive<Record<string, { expanded: boolean; data: any }>>({})
const children = (node: any): any[] => node[props.props.children || 'children'] || []
const key = (node: any) => node[props.nodeKey]
const walk = (nodes: any[]): any[] => nodes.flatMap((node) => [node, ...walk(children(node))])
const all = computed(() => walk(props.data))
watch(
  all,
  (nodes) => {
    for (const node of nodes)
      if (!nodesMap[key(node)]) nodesMap[key(node)] = { data: node, expanded: props.defaultExpandAll }
    for (const id of Object.keys(nodesMap)) if (!nodes.some((node) => String(key(node)) === id)) delete nodesMap[id]
  },
  { immediate: true },
)
const selected = (node: any): boolean => checked.value.includes(key(node))
function half(node: any): boolean {
  return !selected(node) && children(node).some((child) => selected(child) || half(child))
}
function reconcile() {
  if (props.checkStrictly) return
  const next = new Set(checked.value)
  for (const node of [...all.value].reverse())
    if (children(node).length) {
      if (children(node).every((child) => next.has(key(child)))) next.add(key(node))
      else next.delete(key(node))
    }
  checked.value = [...next]
}
function setCheckedKeys(keys: any[]) {
  checked.value = [...keys]
  reconcile()
}
watch(
  () => props.defaultCheckedKeys,
  (keys) => setCheckedKeys(keys),
  { immediate: true, deep: true },
)
function toggle(node: any, value: boolean | 'indeterminate') {
  const targets = props.checkStrictly ? [node] : walk([node])
  const next = new Set(checked.value)
  for (const item of targets)
    if (!item[props.props.disabled || 'disabled']) {
      if (value === true) next.add(key(item))
      else next.delete(key(item))
    }
  checked.value = [...next]
  reconcile()
  emit('check-change', node, value)
  emit('check', node, { checkedKeys: checked.value, halfCheckedKeys: getHalfCheckedKeys() })
}
const getCheckedKeys = () => [...checked.value]
const getHalfCheckedKeys = () => (props.checkStrictly ? [] : all.value.filter(half).map(key))
const getCheckedNodes = () => all.value.filter(selected)
function setCheckedNodes(nodes: any[]) {
  checked.value = walk(nodes).map(key)
  reconcile()
  emit('check-change')
}
function visible(node: any): boolean {
  return !query.value || !!props.filterNodeMethod?.(query.value, node) || children(node).some(visible)
}
const TreeNode = (p: { node: any; key?: any }) => {
  const node = p.node
  const id = key(node)
  const branch = children(node).length > 0
  const expanded = nodesMap[id]?.expanded || !!query.value
  return visible(node) ? (
    <li role='treeitem' aria-expanded={branch ? expanded : undefined} aria-selected={current.value === id}>
      <div class={['ui-tree-node', { 'is-current': current.value === id }]}>
        {branch ? (
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            aria-label={String(node[props.props.label || 'label'])}
            onClick={() => (nodesMap[id]!.expanded = !expanded)}
          >
            {expanded ? <ChevronDown /> : <ChevronRight />}
          </Button>
        ) : (
          <span class='ui-tree-spacer' />
        )}
        {props.showCheckbox ? (
          <Checkbox
            modelValue={half(node) ? 'indeterminate' : selected(node)}
            disabled={node[props.props.disabled || 'disabled']}
            aria-label={String(node[props.props.label || 'label'])}
            onUpdate:modelValue={(value) => toggle(node, value)}
          />
        ) : null}
        <button
          type='button'
          class='ui-tree-label'
          onClick={() => {
            current.value = id
            if (branch && props.expandOnClickNode !== false) nodesMap[id]!.expanded = !expanded
            emit('node-click', node)
          }}
        >
          {node[props.props.label || 'label']}
        </button>
      </div>
      {branch && expanded ? (
        <ul role='group'>
          {children(node).map((child) => (
            <TreeNode key={key(child)} node={child} />
          ))}
        </ul>
      ) : null}
    </li>
  ) : null
}
defineExpose({
  getCheckedKeys,
  getHalfCheckedKeys,
  getCheckedNodes,
  setCheckedKeys,
  setCheckedNodes,
  filter: (value: string) => (query.value = value),
  setCurrentKey: (value: any) => (current.value = value),
  store: { nodesMap },
})
</script>
<template>
  <ul role="tree" class="ui-tree" v-bind="$attrs">
    <TreeNode v-for="node in data" :key="key(node)" :node="node" />
  </ul>
</template>
