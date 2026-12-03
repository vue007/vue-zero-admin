<script setup lang="ts">
import { tableColumnsKey, type ZeTableColumn } from './types/table'
const props = defineProps<Omit<ZeTableColumn<any>, 'key'>>()
const slots = useSlots()
const register = inject(tableColumnsKey, undefined)
const unregister = register?.({ config: props, slots })
onBeforeUnmount(() => unregister?.())
</script>
<template></template>
