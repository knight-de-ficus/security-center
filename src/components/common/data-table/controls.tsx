"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TableQuery } from "./types";
interface TableControlsProps {
  query: TableQuery;
  onChange: (query: TableQuery) => void;
  searchable: boolean;
  total: number;
  pages: number;
  selected: number;
  disabled: boolean;
}
export default function TableControls({
  query,
  onChange,
  searchable,
  total,
  pages,
  selected,
  disabled,
}: TableControlsProps) {
  const t = useTranslations("template");
  return (
    <div className="em-table-controls">
      {searchable && (
        <Input
          aria-label={t("search")}
          placeholder={t("search")}
          value={query.search}
          onChange={(e) =>
            onChange({ ...query, search: e.target.value, pageIndex: 0 })
          }
        />
      )}
      <div className="em-table-page-controls">
        <span role="status">
          {t("page", { page: query.pageIndex + 1, pages, total })}
          {selected > 0 && ` · ${t("selected", { count: selected })}`}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || query.pageIndex === 0}
          onClick={() => onChange({ ...query, pageIndex: query.pageIndex - 1 })}
        >
          {t("previous")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || query.pageIndex >= pages - 1}
          onClick={() => onChange({ ...query, pageIndex: query.pageIndex + 1 })}
        >
          {t("next")}
        </Button>
      </div>
    </div>
  );
}
