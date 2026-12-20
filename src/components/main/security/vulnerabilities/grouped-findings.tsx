"use client";

import { useTranslations } from "next-intl";
import DataTable, { type DataColumn } from "@/components/common/data-table";
import { Button } from "@/components/ui/button";
import { severities } from "../data";
import { tasks } from "../demo-data";
import type { Vulnerability } from "../types";
import { groupIds, groupName, type GroupView } from "./workspace-model";

interface FindingGroup {
  id: string;
  label: string;
  items: Vulnerability[];
}
interface GroupedFindingsProps {
  items: Vulnerability[];
  view: GroupView;
  onGroup: (group: string) => void;
  onEditTask: (task: string) => void;
  taskTitles: Readonly<Record<string, string>>;
  selectedTask?: string | null;
}

export default function GroupedFindings({
  items,
  view,
  onGroup,
  onEditTask,
  taskTitles,
  selectedTask,
}: GroupedFindingsProps) {
  const t = useTranslations("security");
  const groups = new Map<string, FindingGroup>();
  if (view === "task")
    for (const id of tasks)
      groups.set(id, {
        id,
        label: (view === "task" && taskTitles[id]) || groupName(view, id, t),
        items: [],
      });
  for (const item of items) {
    for (const id of groupIds(item, view)) {
      const group = groups.get(id);
      if (group) group.items.push(item);
      else
        groups.set(id, {
          id,
          label: (view === "task" && taskTitles[id]) || groupName(view, id, t),
          items: [item],
        });
    }
  }
  const columns: DataColumn<FindingGroup>[] = [
    {
      id: "name",
      header: t(`register.groupFields.${view}`),
      value: (group) => group.label,
      sortable: true,
      cell: (group) => (
        <button
          type="button"
          className="sec-vuln-link"
          onClick={() => onGroup(group.id)}
        >
          {group.label}
        </button>
      ),
    },
    {
      id: "total",
      header: t("demo.total"),
      value: (group) => group.items.length,
      numeric: true,
      sortable: true,
    },
    {
      id: "risk",
      header: t("register.riskDistribution"),
      value: () => "",
      cell: (group) => {
        const buckets = [...severities].reverse().map((severity) => ({
          severity,
          count: group.items.filter((item) => item.severity === severity)
            .length,
        }));
        const label = buckets
          .map(({ severity, count }) => `${t(`severity.${severity}`)} ${count}`)
          .join(" · ");
        return (
          <div
            className="sec-group-risk"
            role="img"
            aria-label={label}
            title={label}
          >
            {buckets
              .filter(({ count }) => count > 0)
              .map(({ severity, count }) => (
                <span
                  key={severity}
                  className="sec-group-risk-segment"
                  data-level={severity}
                  style={{ flexGrow: count }}
                />
              ))}
          </div>
        );
      },
    },
  ];
  return (
    <div className="sec-finding-groups" data-single-page={groups.size <= 20}>
      <DataTable
        data={[...groups.values()].sort(
          (a, b) =>
            b.items.length - a.items.length || a.label.localeCompare(b.label),
        )}
        columns={columns}
        caption={t(`register.views.${view}`)}
        getRowId={(entry) => entry.id || "unassigned"}
        pageSize={20}
        searchable={false}
        renderActions={
          view === "task"
            ? (entry) =>
                entry.id && (
                  <Button
                    variant="security-ghost"
                    size="sm"
                    aria-pressed={entry.id === selectedTask}
                    onClick={() => onEditTask(entry.id)}
                  >
                    {t("register.associate")}
                  </Button>
                )
            : undefined
        }
      />
    </div>
  );
}
