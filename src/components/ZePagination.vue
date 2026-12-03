<script setup lang="ts">
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationFirst,
  PaginationLast,
  PaginationEllipsis,
} from '@/components/ui/pagination'
import { UiSelect } from './primitives'
const pagination = defineModel<ReturnType<typeof usePagination>>()
function change(page: number) {
  pagination.value?.currentChange(page)
}
</script>
<template>
  <div v-if="pagination" class="ze-pagination">
    <span>{{ $t('base.total', { total: pagination.total }) }}</span>
    <UiSelect
      :model-value="pagination.pageSize"
      :options="pagination.pageSizes.map((value) => ({ label: String(value), value }))"
      :filterable="false"
      :aria-label="$t('base.pageSize')"
      @update:model-value="pagination.sizeChange($event)"
    />
    <Pagination
      :page="pagination.pageNo"
      :total="pagination.total"
      :items-per-page="pagination.pageSize"
      @update:page="change"
    >
      <PaginationContent v-slot="{ items }">
        <PaginationFirst :aria-label="$t('base.firstPage')">«</PaginationFirst>
        <PaginationPrevious :aria-label="$t('base.previousPage')">‹</PaginationPrevious>
        <template v-for="(item, index) in items" :key="index">
          <PaginationItem
            v-if="item.type === 'page'"
            :value="item.value"
            :aria-label="$t('base.pageNumber', { number: item.value })"
          >
            {{ item.value }}
          </PaginationItem>
          <PaginationEllipsis v-else />
        </template>
        <PaginationNext :aria-label="$t('base.nextPage')">›</PaginationNext>
        <PaginationLast :aria-label="$t('base.lastPage')">»</PaginationLast>
      </PaginationContent>
    </Pagination>
  </div>
</template>
