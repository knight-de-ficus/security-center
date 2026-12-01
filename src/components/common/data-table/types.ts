import type { ReactNode } from "react";
export interface DataColumn<T> {
  id: string;
  header: string;
  value: (item: T) => string | number | null;
  cell?: (item: T) => ReactNode;
  sortable?: boolean;
  numeric?: boolean;
}
export interface TableQuery {
  search: string;
  sort: { id: string; descending: boolean } | null;
  pageIndex: number;
  pageSize: number;
}
interface DataTableBaseProps<T> {
  data: T[];
  columns: DataColumn<T>[];
  getRowId: (item: T) => string;
  caption: string;
  pageSize?: number;
  searchable?: boolean;
  selectable?: boolean;
  selectedIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  renderActions?: (item: T) => ReactNode;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}
export type DataTableProps<T> = DataTableBaseProps<T> &
  (
    | {
        query?: never;
        total?: never;
        onQueryChange?: (query: TableQuery) => void;
      }
    | {
        query: TableQuery;
        total: number;
        onQueryChange: (query: TableQuery) => void;
      }
  );
