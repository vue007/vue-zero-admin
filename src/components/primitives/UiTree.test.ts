// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UiTree from './UiTree.vue'
const data = [
  {
    id: 1,
    label: 'Root',
    children: [
      { id: 2, label: 'Read' },
      { id: 3, label: 'Write' },
    ],
  },
]
describe('permission tree', () => {
  it('keeps partial selections and cascades parent changes', async () => {
    const tree = mount(UiTree, { props: { data, showCheckbox: true, defaultExpandAll: true, defaultCheckedKeys: [2] } })
    expect(tree.vm.getCheckedKeys()).toEqual([2])
    expect(tree.vm.getHalfCheckedKeys()).toEqual([1])
    await tree.get('[role=checkbox]').trigger('click')
    expect(new Set(tree.vm.getCheckedKeys())).toEqual(new Set([1, 2, 3]))
    await tree.get('[role=checkbox]').trigger('click')
    expect(tree.vm.getCheckedKeys()).toEqual([])
  })
  it('preserves independent parent selection in strict mode', () => {
    const tree = mount(UiTree, { props: { data, checkStrictly: true } })
    tree.vm.setCheckedKeys([1])
    expect(tree.vm.getCheckedKeys()).toEqual([1])
    expect(tree.vm.getHalfCheckedKeys()).toEqual([])
  })
  it('retains ancestors when filtering nested departments', async () => {
    const tree = mount(UiTree, { props: { data, filterNodeMethod: (query, node) => node.label.includes(query) } })
    tree.vm.filter('Read')
    await tree.vm.$nextTick()
    expect(tree.text()).toContain('Root')
    expect(tree.text()).toContain('Read')
    expect(tree.text()).not.toContain('Write')
  })
})
