// @vitest-environment jsdom
import { mount, flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import i18n from '@/i18n'
import ZeForm from './ZeForm.vue'
import ZeFormItem from './ZeFormItem.vue'
const global = { plugins: [i18n] }
describe('ZeForm schema and validation', () => {
  it('renders visible schema fields and validates required, email and callback rules', async () => {
    const wrapper = mount(ZeForm, {
      props: {
        modelValue: { name: '', email: 'bad', password: 'short' },
        items: [
          { prop: 'name', type: 'text', label: 'Name' },
          { prop: 'email', type: 'text' },
          { prop: 'password', type: 'text' },
          { prop: 'internal', hidden: true },
        ],
        rules: {
          name: [{ required: true, message: 'Name required' }],
          email: [{ type: 'email', message: 'Invalid email' }],
          password: [{ validator: (_r, v, cb) => (v === 'correct' ? cb() : cb(new Error('Invalid password'))) }],
        },
      },
      global,
    })
    await expect(wrapper.vm.validate()).rejects.toMatchObject({
      name: 'Name required',
      email: 'Invalid email',
      password: 'Invalid password',
    })
    expect(wrapper.findAll('input')).toHaveLength(3)
    wrapper.vm.setFields({ name: 'Ada', email: 'ada@example.com', password: 'correct' })
    await expect(wrapper.vm.validate()).resolves.toBe(true)
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
  })
  it('resets to a cloned initial model and validates manually declared fields', async () => {
    const wrapper = mount(ZeForm, {
      props: { modelValue: { name: 'initial' } },
      slots: { default: () => h(ZeFormItem, { type: 'text', prop: 'name', required: true }) },
      global,
    })
    wrapper.vm.setFields({ name: '' })
    await expect(wrapper.vm.validate()).rejects.toBeDefined()
    wrapper.vm.resetFields()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([{ name: 'initial' }])
    await flushPromises()
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
  })
  it('validates required multiselect values without treating trigger as a type constraint', async () => {
    const wrapper = mount(ZeForm, {
      props: {
        modelValue: { scopes: ['read'] },
        rules: { scopes: [{ required: true, trigger: 'change', message: 'Choose a scope' }] },
      },
      global,
    })
    await expect(wrapper.vm.validate()).resolves.toBe(true)
    wrapper.vm.setFields({ scopes: [] })
    await expect(wrapper.vm.validate()).rejects.toMatchObject({ scopes: 'Choose a scope' })
  })
})
