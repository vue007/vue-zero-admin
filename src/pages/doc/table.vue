<template>
  <VPage>
    <template #header>
      <ze-form inline>
        <ze-form-item class="ml-auto">
          <UiButton @click="refresh" :loading="loading">search</UiButton>
          <UiButton ref="filterColRef">filter columns</UiButton>
        </ze-form-item>
      </ze-form>
    </template>

    <ze-table
      :data="tableData"
      :columns="[
        { prop: 'age', label: $t('doc.col.age'), minWidth: 120, headerAlign: 'center', align: 'center' },
        { prop: 'sex', label: $t('doc.col.sex'), minWidth: 120 },
        { prop: 'hasPassion', label: $t('doc.col.hasPassion'), minWidth: 120 },
        { prop: 'city', label: $t('doc.col.city'), minWidth: 120, headerAlign: 'center', align: 'center' },
        { prop: 'startDate', label: $t('doc.col.startDate'), minWidth: 160 },
        { prop: 'createdTime', label: $t('doc.col.createdTime'), minWidth: 160 },
      ]"
      :filterColVR="filterColRef"
      :loading="loading"
    >
      <template #col-hasPassion="scope">
        <UiSwitch :modelValue="scope.row.hasPassion" @update:modelValue="scope.row.hasPassion = $event" />
      </template>

      <ZeTableColumn min-width="160">
        <UiButton link type="primary" size="small">{{ $t('base.delete') }}</UiButton>
      </ZeTableColumn>
    </ze-table>

    <template #content-footer>
      <ze-pagination class="ml-a" v-model="pagination" />
    </template>
  </VPage>
</template>

<script setup lang="ts">
import { UiButton, UiSwitch } from '@/components/primitives'
import { userApi } from '@/api/_index'

const searchForm = reactive({ pageNo: 1, pageSize: 10 })

const [tableData, refresh, pagination, loading] = useTable(userApi.listUser, searchForm, { immediate: true })

const filterColRef = ref()

onMounted(() => {})
</script>

<style lang="scss" scoped></style>
