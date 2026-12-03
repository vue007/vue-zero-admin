import { Message } from '@/lib/feedback'
import { isRef, nextTick, ref, type Ref } from 'vue'
import type { _AxiosResponse } from 'axios'
import { isFunction, isPlainObject, isString, merge } from 'es-toolkit'
import { isObject } from 'es-toolkit/compat'
import type { ApiDataOf, ApiError, ApiPromise, ApiResponse } from '@/api/_fetch'
import { iteratorObject } from '@/utils/iterator-object'
import type { BaseType, IteratorObjectReturn } from './_type'

export type UseApiOnSuccessFn<T> = (res?: _AxiosResponse<ApiResponse<T>>) => void
export type UseApiOnSubmitFn<T, X = T & { [prop: string]: any }> = (data: X) => Promise<boolean | X>
export type UseApiOnErrorFn = (err: ApiError) => void

type RequestValue = BaseType | any[] | { [prop: string]: any }
type RequestExtraData = RequestValue | (() => RequestValue)
type UseApiRequest<D> = (extraData?: RequestExtraData) => Promise<_AxiosResponse<ApiResponse<D>> | void>

type UseApiFields<D> = {
  data: Ref<D | undefined>
  request: UseApiRequest<D>
  loading: Ref<boolean>
}

export type UseApiReturn<D> = IteratorObjectReturn<
  UseApiFields<D>,
  [UseApiFields<D>['data'], UseApiFields<D>['request'], UseApiFields<D>['loading']]
>

export type UseApiConcurrency = 'parallel' | 'takeLatest'

export type UseApiOptions<P, D> = {
  immediate?: boolean
  concurrency?: UseApiConcurrency
  tipError?: boolean | string | Ref
  tipSuccess?: boolean | string | Ref
  onSuccess?: UseApiOnSuccessFn<D>
  onError?: UseApiOnErrorFn
  onFinally?: () => void
  onSubmit?: UseApiOnSubmitFn<P>
}

/**
 * useApi
 * @param api one of src/api fetch backend apis
 * @param params request params
 * @param options options
 * @returns [apiData, request, loading]
 *
 * @author Akai
 */
export function useApi<A extends (params: any) => ApiPromise<any>>(
  api: A,
  params?: any,
  options?: UseApiOptions<Parameters<A>[0], ApiDataOf<ReturnType<A>>>,
): UseApiReturn<ApiDataOf<ReturnType<A>>>
export function useApi<P, D>(
  api: (params: P) => ApiPromise<D>,
  params?: (Partial<P> | any) | (() => Partial<P> | any),
  options?: UseApiOptions<P, D>,
): UseApiReturn<D>
export function useApi<P, D>(
  api: (params: P) => ApiPromise<D>,
  params?: (Partial<P> | any) | (() => Partial<P> | any),
  options?: UseApiOptions<P, D>,
): UseApiReturn<D> {
  const loading = ref(false)
  const apiData = ref<D>()
  let latestRequestId = 0
  let activeRequestCount = 0

  const executeRequest: UseApiRequest<D> = async (extraData?: RequestExtraData) => {
    const requestId = ++latestRequestId
    activeRequestCount += 1
    loading.value = true
    let requestData = {} as P & { [prop: string]: any }
    const shouldHandleSideEffects = () => options?.concurrency !== 'takeLatest' || requestId === latestRequestId

    const finishRequest = () => {
      activeRequestCount = Math.max(0, activeRequestCount - 1)
      if (options?.concurrency === 'takeLatest') {
        if (requestId === latestRequestId) loading.value = false
      } else {
        loading.value = activeRequestCount > 0
      }
      if (shouldHandleSideEffects()) options?.onFinally?.()
    }

    try {
      const resolvedParams = isFunction(params) ? params() : isRef(params) ? params.value : params
      const resolvedExtraData = isFunction(extraData) ? extraData() : extraData

      if (extraData !== undefined) {
        // Merge records, but replace scalar and array request arguments as a whole.
        requestData = (
          isPlainObject(resolvedParams) && isPlainObject(resolvedExtraData)
            ? Object.assign({}, resolvedParams, resolvedExtraData)
            : resolvedExtraData
        ) as P & { [prop: string]: any }
      } else if (resolvedParams !== undefined) {
        requestData = (isPlainObject(resolvedParams) ? Object.assign({}, resolvedParams) : resolvedParams) as P & {
          [prop: string]: any
        }
      }
    } catch (error) {
      finishRequest()
      throw error
    }

    const _api = (data: P) =>
      Promise.resolve()
        .then(() => api(data))
        .then((res) => {
          if (requestId === latestRequestId) apiData.value = res.apiData
          if (shouldHandleSideEffects()) options?.onSuccess?.(res)
          if (shouldHandleSideEffects() && options?.tipSuccess)
            Message.success(
              isString(options.tipSuccess)
                ? options.tipSuccess
                : isObject(options.tipSuccess)
                  ? options.tipSuccess.value
                  : '请求成功', // $t('request.success') TODO 国际化
            )
          return res
        })
        .catch((error) => {
          const err = normalizeApiError(error)
          if (shouldHandleSideEffects()) options?.onError?.(err)
          if (shouldHandleSideEffects() && options?.tipError) {
            const message = isString(options.tipError)
              ? options.tipError
              : isObject(options.tipError)
                ? options.tipError.value
                : err.data?.msg || err.message || '请求失败'
            Message.error(message)
          }
          throw err
        })
        .finally(() => {
          finishRequest()
        })

    if (options?.onSubmit) {
      let result: boolean | (P & { [prop: string]: any })
      try {
        result = await options.onSubmit(requestData)
      } catch (e) {
        console.log(e)

        Message.error('表单校验未通过') // TODO 国际化
        finishRequest()
        return
      }
      if (result === false) {
        finishRequest()
        return
      }
      if (isObject(result)) merge(requestData, result)
    }
    return _api(requestData)
  }

  const request: UseApiRequest<D> = (extraData?: RequestExtraData) => {
    const execution = executeRequest(extraData)
    // Mark ignored event-handler promises as handled while preserving rejection
    // for callers that await or attach their own catch handler.
    void execution.catch(() => undefined)
    return execution
  }

  if (options?.immediate) nextTick(() => request())

  return iteratorObject({ data: apiData, request, loading }, ['data', 'request', 'loading'] as const) as UseApiReturn<D>
}

const normalizeApiError = (error: unknown): ApiError => {
  if (isObject(error)) return error as ApiError
  return Object.assign(new Error(String(error || '请求失败')), {
    data: undefined,
  }) as unknown as ApiError
}
