// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import ZePagination from './ZePagination.vue'
import { usePagination } from '@/hooks/usePagination'
import { Pagination } from '@/components/ui/pagination'
import { UiSelect } from './primitives'
describe('ZePagination', () => {
  it('keeps page and size changes synchronized with the request hook', async () => {
    const request = vi.fn()
    const pagination = usePagination(request)
    pagination.setTotal(100)
    const wrapper = mount(ZePagination, { props: { modelValue: pagination }, global: { plugins: [i18n] } })
    wrapper.findComponent(Pagination).vm.$emit('update:page', 2)
    expect(pagination.pageNo).toBe(2)
    wrapper.findComponent(UiSelect).vm.$emit('update:modelValue', 20)
    expect(pagination.pageSize).toBe(20)
    expect(pagination.pageNo).toBe(1)
    expect(request).toHaveBeenCalledTimes(2)
  })
})
