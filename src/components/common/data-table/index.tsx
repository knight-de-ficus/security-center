"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import AsyncState from "@/components/common/async-state";
import Controls from "./controls";
import { positiveInteger, tablePage, togglePageSelection } from "./model";
import type { DataTableProps, TableQuery } from "./types";
export type { DataColumn, DataTableProps, TableQuery } from "./types";
const features = tableFeatures({});
export default function DataTable<T extends object>({
  data,
  columns,
  getRowId,
  caption,
  pageSize = 10,
  searchable = true,
  selectable = false,
  selectedIds,
  onSelectionChange,
  renderActions,
  loading = false,
  error,
  onRetry,
  query: controlledQuery,
  total: serverTotal,
  onQueryChange,
}: DataTableProps<T>) {
  const t = useTranslations("template"),
    locale = useLocale();
  const [localQuery, setLocalQuery] = useState<TableQuery>({
    search: "",
    sort: null,
    pageIndex: 0,
    pageSize: positiveInteger(pageSize),
  });
  const [localSelection, setLocalSelection] = useState<string[]>([]);
  const query = controlledQuery ?? localQuery;
  const selected = selectedIds ?? localSelection;
  const server = controlledQuery !== undefined;
  const local = useMemo(
    () => tablePage(data, columns, query, locale),
    [data, columns, query, locale],
  );
  const total = server ? Math.max(0, serverTotal) : local.total;
  const pages = server
    ? Math.max(1, Math.ceil(total / positiveInteger(query.pageSize)))
    : local.pages;
  const pageIndex = server
    ? Math.min(Math.max(0, query.pageIndex), pages - 1)
    : local.pageIndex;
  const rows = server ? data : local.rows;
  const helper = useMemo(() => createColumnHelper<typeof features, T>(), []);
  const definitions = useMemo(
    () =>
      helper.columns(
        columns.map((column) =>
          helper.accessor(column.value, { id: column.id }),
        ),
      ),
    [columns, helper],
  );
  const table = useTable({
    features,
    data: rows,
    columns: definitions,
    getRowId,
  });
  function changeQuery(next: TableQuery) {
    if (!server) setLocalQuery(next);
    onQueryChange?.(next);
  }
  function select(next: string[]) {
    if (selectedIds === undefined) setLocalSelection(next);
    onSelectionChange?.(next);
  }
  const visibleIds = rows.map(getRowId);
  const all =
    visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));
  return (
    <div className="em-table-frame" data-card-elevation>
      <Controls
        query={{ ...query, pageIndex }}
        onChange={changeQuery}
        searchable={searchable}
        total={total}
        pages={pages}
        selected={selected.length}
        disabled={loading}
      />
      <AsyncState
        loading={loading}
        error={error}
        onRetry={onRetry}
        empty={rows.length === 0}
      >
        <div className="max-w-full overflow-x-auto">
          <Table>
            <caption className="sr-only">{caption}</caption>
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableCell isHeader>
                    <Checkbox
                      aria-label={t("selectAll")}
                      checked={all}
                      indeterminate={
                        !all && visibleIds.some((id) => selected.includes(id))
                      }
                      onCheckedChange={() =>
                        select(togglePageSelection(selected, visibleIds))
                      }
                    />
                  </TableCell>
                )}
                {columns.map((column) => (
                  <TableCell
                    isHeader
                    key={column.id}
                    className={column.numeric ? "em-numeric" : undefined}
                    aria-sort={
                      query.sort?.id === column.id
                        ? query.sort.descending
                          ? "descending"
                          : "ascending"
                        : undefined
                    }
                  >
                    {column.sortable ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={t("sort", { column: column.header })}
                        onClick={() =>
                          changeQuery({
                            ...query,
                            pageIndex: 0,
                            sort: {
                              id: column.id,
                              descending:
                                query.sort?.id === column.id
                                  ? !query.sort.descending
                                  : false,
                            },
                          })
                        }
                      >
                        {column.header}
                        {query.sort?.id === column.id
                          ? query.sort.descending
                            ? " ↓"
                            : " ↑"
                          : null}
                      </Button>
                    ) : (
                      column.header
                    )}
                  </TableCell>
                ))}
                {renderActions && (
                  <TableCell isHeader>{t("actions")}</TableCell>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  aria-selected={
                    selectable ? selected.includes(row.id) : undefined
                  }
                >
                  {selectable && (
                    <TableCell>
                      <Checkbox
                        aria-label={t("selectRow", { id: row.id })}
                        checked={selected.includes(row.id)}
                        onCheckedChange={() =>
                          select(
                            selected.includes(row.id)
                              ? selected.filter((id) => id !== row.id)
                              : [...selected, row.id],
                          )
                        }
                      />
                    </TableCell>
                  )}
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      className={column.numeric ? "em-numeric" : undefined}
                    >
                      {column.cell
                        ? column.cell(row.original)
                        : (column.value(row.original) ?? "—")}
                    </TableCell>
                  ))}
                  {renderActions && (
                    <TableCell>{renderActions(row.original)}</TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </AsyncState>
    </div>
  );
}
