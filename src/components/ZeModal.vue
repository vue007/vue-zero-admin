<template>
  <Component
    :is="WrapComp"
    class="modal-dialog"
    v-bind="$attrs"
    v-model="model"
    @close="close"
    @closed="emit('closed')"
    :size="$attrs.size || $attrs.width"
    :append-to-body="props.appendToBody"
    :busy="opening"
    @submit.prevent
  >
    <template #header>
      <slot name="title">
        <span class="modal-title">{{ $attrs.title }}</span>
      </slot>
    </template>

    <template #default>
      <fieldset :disabled="opening"><slot></slot></fieldset>
    </template>

    <template #footer>
      <slot name="footer">
        <div v-if="options.showAction" class="modal-footer">
          <ze-actions
            :actions="[
              { content: t('base.cancel'), onClick: () => close(), disabled: opening },
              {
                content: t('base.confirm'),
                type: 'primary',
                onClick: (e?: Event) => handleConfirm(e),
                loading: submitting || opening,
              },
            ]"
          />
        </div>
      </slot>
    </template>
  </Component>
</template>

<script lang="tsx" setup>
import { Message } from '@/lib/feedback'
import { UiDialog, UiDrawer } from './primitives'
import { isUndefined } from 'es-toolkit'
import { ZE_MODAL_FORM_KEY, type ZeFormInstance } from './types/form'
let { t } = useI18nLocal()

const modalForm = ref<ZeFormInstance>()
provide(ZE_MODAL_FORM_KEY, modalForm)
const emit = defineEmits(['open', 'close', 'closed', 'confirm', 'cancel'])

const WrapComp = computed(() => (options.type === 'drawer' ? UiDrawer : UiDialog))

const model = defineModel<any>()
const props = defineProps({
  type: { type: String as PropType<'dialog' | 'drawer'>, default: 'dialog', require: true },
  showAction: { type: Boolean, default: true },
  isFull: { type: Boolean, default: () => false },
  readonly: { type: Boolean, default: () => false },
  submitting: { type: Boolean, default: () => false },
  footerConfirmTxt: { type: String, default: () => undefined },
  load: { type: Function as PropType<(data?: any) => unknown | Promise<unknown>> },
  appendToBody: { type: Boolean, default: true },
})

// const attrs = useAttrs()
const options = reactive({
  type: props.type,
  showAction: props.showAction,
})
watch(
  () => props,
  (val: any) => setData(val),
  { deep: true },
)

const setData = ({ type, showAction, title, submitting }: any) => {
  if (!isUndefined(type)) options.type = type
  if (!isUndefined(showAction)) options.showAction = showAction
}
const getData = () => {
  return {
    type: options.type,
    showAction: options.showAction,
  }
}

const opening = ref(false)
let openVersion = 0
const open = async (data: object | undefined = undefined) => {
  const version = ++openVersion
  opening.value = true
  model.value = true
  emit('open', data)
  try {
    await nextTick()
    modalForm.value?.setFields(data)
    await props.load?.(data)
  } finally {
    if (version === openVersion) opening.value = false
  }
}

const close = (e?: Event) => {
  if (modalForm.value) modalForm.value.clearValidate()
  if (model.value) emit('close', e)
  e?.stopPropagation()
  model.value = false
}

const handleConfirm = async (e?: Event) => {
  if (opening.value || props.submitting) return
  if (modalForm.value) {
    try {
      await modalForm.value?.validate()
      emit('confirm', e)
    } catch (error) {
      Message.error(t('base.validationFailed'))
      console.warn(error)
    }
  } else {
    emit('confirm', e)
  }
}

const toggle = (isShow: boolean) => (model.value = isShow)

defineExpose({ toggle, open, close, setData, getData, confirm: handleConfirm, form: modalForm })
</script>

<!-- global style -->
<style lang="scss">
.modal-dialog {
  .ui-dialog {
    height: auto;
    width: auto;
    max-height: 50vh;
    overflow-y: scroll;
  }

  &.ui-drawer {
    .modal-footer {
      display: flex;
      min-height: 40px;
      margin-top: 40px;
      bottom: 0;
    }
    .ui-drawer__header {
      margin-bottom: unset;
    }
  }

  .modal-title {
    font-size: 22px;
    font-weight: 500;
    color: $text-color-primary;
  }

  .modal-footer {
    padding-top: 16px;
    display: flex;
    justify-content: end;
    gap: 12px;

    .ui-button {
      margin-left: unset;
    }
  }
}
</style>
