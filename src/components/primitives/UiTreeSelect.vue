<script setup lang="ts">
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import UiTree from './UiTree.vue'
const model = defineModel<any>()
const props = withDefaults(
  defineProps<{
    options?: any[]
    data?: any[]
    props?: any
    nodeKey?: string
    multiple?: boolean
    disabled?: boolean
    placeholder?: string
    checkStrictly?: boolean
    clearable?: boolean
  }>(),
  { options: () => [], nodeKey: 'id' },
)
const opened = ref(false)
const nodes = computed(() => props.data || props.options)
const config = computed(() => ({ label: 'label', children: 'children', value: props.nodeKey, ...props.props }))
const all = computed(() => {
  const walk = (items: any[]): any[] => items.flatMap((item) => [item, ...walk(item[config.value.children] || [])])
  return walk(nodes.value)
})
const label = computed(() =>
  all.value
    .filter((item) => (Array.isArray(model.value) ? model.value : [model.value]).includes(item[config.value.value]))
    .map((item) => item[config.value.label])
    .join(', '),
)
function select(node: any) {
  if (!props.multiple) {
    model.value = node[config.value.value]
    opened.value = false
  }
}
const tree = ref<InstanceType<typeof UiTree>>()
</script>
<template>
  <Popover v-model:open="opened">
    <PopoverTrigger as-child>
      <Button
        type="button"
        variant="outline"
        :disabled="disabled"
        role="combobox"
        :aria-expanded="opened"
        class="ui-tree-select"
      >
        {{ label || placeholder }} ⌄
      </Button>
    </PopoverTrigger>
    <PopoverContent class="max-h-80 overflow-auto">
      <UiTree
        ref="tree"
        :data="nodes"
        :node-key="config.value"
        :props="config"
        :show-checkbox="multiple"
        :check-strictly="checkStrictly"
        :default-checked-keys="Array.isArray(model) ? model : []"
        default-expand-all
        @node-click="select"
        @check-change="model = tree?.getCheckedKeys()"
      />
      <Button
        v-if="clearable"
        type="button"
        variant="ghost"
        @click="
          model = multiple ? [] : '';
          opened = false
        "
      >
        {{ $t('base.clear') }}
      </Button>
    </PopoverContent>
  </Popover>
</template>
