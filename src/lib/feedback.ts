import { reactive } from 'vue'
import { toast } from 'vue-sonner'
import i18n from '@/i18n'
export const Message = {
  success: toast.success,
  error: toast.error,
  warning: toast.warning,
  info: toast.info,
  closeAll: toast.dismiss,
}
export const confirmation = reactive({
  open: false,
  message: '',
  title: '',
  confirmText: '',
  cancelText: '',
  prompt: false,
  value: '',
  error: '',
  inputType: 'text',
})
let inputValidator: ((value: string) => boolean | string) | undefined
let settle: ((accept: boolean) => void) | undefined
export function settleConfirmation(accept: boolean) {
  if (accept && confirmation.prompt && inputValidator) {
    const result = inputValidator(confirmation.value)
    if (result !== true) {
      confirmation.error = typeof result === 'string' ? result : i18n.global.t('base.validationFailed')
      return
    }
  }
  confirmation.open = false
  settle?.(accept)
  settle = undefined
}
export const MessageBox = {
  prompt(message: string, title: string, options?: Record<string, any>): Promise<{ value: string; action: 'confirm' }> {
    const result = this.confirm(message, title, options)
    confirmation.prompt = true
    confirmation.inputType = options?.inputType || 'text'
    inputValidator = options?.inputValidator
    return result.then(() => ({ value: confirmation.value, action: 'confirm' as const }))
  },
  confirm(
    message: string,
    titleOrOptions?: string | Record<string, any>,
    options?: Record<string, any>,
  ): Promise<'confirm'> {
    settleConfirmation(false)
    const config = typeof titleOrOptions === 'object' ? titleOrOptions : options
    Object.assign(confirmation, {
      open: true,
      prompt: false,
      value: '',
      error: '',
      message,
      title: typeof titleOrOptions === 'string' ? titleOrOptions : i18n.global.t('base.confirm'),
      confirmText: config?.confirmButtonText || i18n.global.t('base.confirm'),
      cancelText: config?.cancelButtonText || i18n.global.t('base.cancel'),
    })
    return new Promise((resolve, reject) => {
      settle = (accept) => (accept ? resolve('confirm') : reject('cancel'))
    })
  },
}
