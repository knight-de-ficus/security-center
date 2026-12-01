import type { DataColumn, TableQuery } from "./types";
export function positiveInteger(value: number, fallback = 10) {
  return Number.isFinite(value) && value >= 1 ? Math.floor(value) : fallback;
}
export function tablePage<T>(
  data: T[],
  columns: DataColumn<T>[],
  query: TableQuery,
  locale: string,
) {
  const search = query.search.trim().toLocaleLowerCase(locale);
  const filtered = search
    ? data.filter((item) =>
        columns.some((column) =>
          String(column.value(item) ?? "")
            .toLocaleLowerCase(locale)
            .includes(search),
        ),
      )
    : [...data];
  const sort = query.sort;
  const column =
    sort && columns.find((column) => column.id === sort.id && column.sortable);
  if (column && sort)
    filtered.sort((a, b) => {
      const av = column.value(a),
        bv = column.value(b);
      // Missing values remain last in both directions.
      if (av === null) return bv === null ? 0 : 1;
      if (bv === null) return -1;
      const result =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv), locale, { numeric: true });
      return sort.descending ? -result : result;
    });
  const size = positiveInteger(query.pageSize);
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const pageIndex = Math.min(
    Math.max(
      0,
      Number.isFinite(query.pageIndex) ? Math.floor(query.pageIndex) : 0,
    ),
    pages - 1,
  );
  return {
    rows: filtered.slice(pageIndex * size, (pageIndex + 1) * size),
    total: filtered.length,
    pages,
    pageIndex,
  };
}
export function togglePageSelection(
  selected: readonly string[],
  visible: readonly string[],
) {
  const all =
    visible.length > 0 && visible.every((id) => selected.includes(id));
  const next = new Set(selected);
  for (const id of visible) {
    if (all) next.delete(id);
    else next.add(id);
  }
  return [...next];
}
