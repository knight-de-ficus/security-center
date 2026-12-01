"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import DataTable, { type DataColumn } from "@/components/common/data-table";
import ComponentCard from "@/components/common/component-card";
import { Button } from "@/components/ui/button";
interface ExampleRecord {
  id: string;
  name: string;
  count: number;
}
const data: ExampleRecord[] = [
  { id: "API", name: "API", count: 12 },
  { id: "Web", name: "Web", count: 8 },
  { id: "Worker", name: "Worker", count: 3 },
];
export default function ReusableTableExample() {
  const t = useTranslations("template");
  const [state, setState] = useState<"ready" | "loading" | "empty" | "error">(
    "ready",
  );
  const columns: DataColumn<ExampleRecord>[] = [
    { id: "name", header: t("name"), value: (r) => r.name, sortable: true },
    {
      id: "count",
      header: t("count"),
      value: (r) => r.count,
      sortable: true,
      numeric: true,
    },
  ];
  return (
    <ComponentCard title={t("tableTitle")}>
      <div className="em-control-row" role="group" aria-label={t("state")}>
        {(["ready", "loading", "empty", "error"] as const).map((value) => (
          <Button
            key={value}
            variant={state === value ? "primary" : "outline"}
            size="sm"
            aria-pressed={state === value}
            onClick={() => setState(value)}
          >
            {t(value)}
          </Button>
        ))}
      </div>
      <DataTable
        data={state === "empty" ? [] : data}
        columns={columns}
        getRowId={(row) => row.id}
        caption={t("tableTitle")}
        pageSize={2}
        selectable
        loading={state === "loading"}
        error={state === "error" ? t("exampleError") : null}
        onRetry={() => setState("ready")}
      />
    </ComponentCard>
  );
}
