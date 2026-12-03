import type { Plugin } from 'vue'
export const basePlugin: Plugin = {
  install(app) {
    app.directive('tooltip', {
      mounted(el, { value }) {
        el.title = typeof value === 'string' ? value : value?.content || ''
      },
      updated(el, { value }) {
        el.title = typeof value === 'string' ? value : value?.content || ''
      },
    })
    app.directive('loading', {
      mounted(el, { value }) {
        el.setAttribute('aria-busy', String(!!value))
        el.classList.toggle('is-loading', !!value)
      },
      updated(el, { value }) {
        el.setAttribute('aria-busy', String(!!value))
        el.classList.toggle('is-loading', !!value)
      },
    })
  },
}
