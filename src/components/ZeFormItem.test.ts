// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import ZeFormItem from './ZeFormItem.vue'
describe('ZeFormItem', () => {
  it('associates labels with inputs and forwards translated placeholders', () => {
    const wrapper = mount(ZeFormItem, {
      props: { type: 'text', prop: 'userName', label: 'Username', plh: 'Enter username' },
      global: { plugins: [i18n] },
    })
    expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('input').attributes('id'))
    expect(wrapper.get('input').attributes('placeholder')).toBe('Enter username')
  })
  it('forwards native input focus and model updates', async () => {
    const wrapper = mount(ZeFormItem, { props: { type: 'text' }, attachTo: document.body, global: { plugins: [i18n] } })
    wrapper.vm.focus()
    expect(document.activeElement).toBe(wrapper.get('input').element)
    await wrapper.get('input').setValue('Ada')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['Ada'])
    wrapper.unmount()
  })
})
