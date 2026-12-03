// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import i18n from '@/i18n'
import ZeTable from './ZeTable.vue'
import ZeTableColumn from './ZeTableColumn.vue'
const global = { plugins: [i18n] }
describe('ZeTable', () => {
  it('renders schema and inline columns, scoped slots and hidden fields', async () => {
    const wrapper = mount(ZeTable, {
      props: {
        data: [{ id: 1, name: 'Ada' }],
        columns: [
          { prop: 'name', label: 'Name' },
          { prop: 'id', hidden: true },
        ],
      },
      slots: { default: () => h(ZeTableColumn, { label: 'Actions' }, { default: ({ row }: any) => `edit:${row.id}` }) },
      global,
    })
    await nextTick()
    expect(wrapper.findAll('th').map((x) => x.text())).toEqual(['Name', 'Actions'])
    expect(wrapper.text()).toContain('edit:1')
  })
  it('expands nested rows recursively, tracks selection and clears removed records', async () => {
    const child = { id: 2, name: 'Child' },
      parent = { id: 1, name: 'Parent', children: [child] }
    const wrapper = mount(ZeTable, {
      props: { data: [parent], columns: [{ prop: 'name', label: 'Name' }], rowKey: 'id' },
      global,
    })
    expect(wrapper.text()).not.toContain('Child')
    wrapper.vm.toggleAllExpansion()
    await nextTick()
    expect(wrapper.text()).toContain('Child')
    wrapper.vm.toggleRowSelection(parent, true)
    expect(wrapper.emitted('selection-change')?.at(-1)).toEqual([[parent]])
    await wrapper.setProps({ data: [] })
    expect(wrapper.vm.getSelectionRows()).toEqual([])
  })
})
