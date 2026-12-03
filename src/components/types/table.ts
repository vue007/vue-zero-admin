import type { InjectionKey, Slots } from 'vue'
export interface ZeTableColumn<TRow extends object = Record<string, any>> {
  prop?: Extract<keyof TRow, string>
  label?: string
  labelT?: string
  key?: string
  hidden?: boolean
  type?: string
  fixed?: boolean | 'left' | 'right'
  width?: string | number
  minWidth?: string | number
  sortable?: boolean | string
  formatter?: (row: TRow, column: any, value: any, index: number) => any
  align?: string
  headerAlign?: string
  showOverflowTooltip?: boolean
  selectable?: (row: TRow, index: number) => boolean
  [key: string]: any
}
export const defineTableColumns = <TRow extends object>(columns: ZeTableColumn<TRow>[]) => columns
export type ZeTableInstance = {
  toggleAllExpansion(): void
  toggleRowExpansion(row: any, expanded?: boolean): void
  toggleRowSelection(row: any, selected?: boolean): void
  clearSelection(): void
  getSelectionRows(): any[]
  setCurrentRow(row: any): void
  doLayout(): void
  clearSort(): void
}
export interface TableSlotColumn {
  config: ZeTableColumn
  slots: Slots
}
export const tableColumnsKey: InjectionKey<(column: TableSlotColumn) => () => void> = Symbol('ze-table-columns')
