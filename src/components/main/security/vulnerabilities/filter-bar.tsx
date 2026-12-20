"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SearchIcon } from "@/icons";
import SecuritySelect from "../shared/select";
import { severities, statuses } from "../data";
import type { Vulnerability } from "../types";
import {
  emptyFilters,
  scopes,
  taskIds,
  taskName,
  teamName,
  typeName,
  type FindingFilters,
} from "./workspace-model";

interface FilterBarProps {
  items: Vulnerability[];
  filters: FindingFilters;
  onChange: (value: FindingFilters) => void;
}

export default function FilterBar({
  items,
  filters,
  onChange,
}: FilterBarProps) {
  const t = useTranslations("security");
  const container = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  useEffect(() => {
    const view = container.current;
    const content = strip.current;
    if (!view || !content) return;
    function updateEdges() {
      if (!view) return;
      const distance = Math.abs(view.scrollLeft);
      const max = view.scrollWidth - view.clientWidth;
      const start = distance > 1;
      const end = distance < max - 1;
      setEdges((old) =>
        old.start === start && old.end === end ? old : { start, end },
      );
    }
    const observer = new ResizeObserver(updateEdges);
    observer.observe(view);
    observer.observe(content);
    view.addEventListener("scroll", updateEdges, { passive: true });
    return () => {
      observer.disconnect();
      view.removeEventListener("scroll", updateEdges);
    };
  }, []);
  const fromValues = (values: Iterable<string>, name: (id: string) => string) =>
    [...new Set([...values].filter((value) => value !== ""))]
      .map((value) => ({ value, label: name(value) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  const fromItems = (
    key: "owner" | "team" | "title" | "handler" | "ip" | "asset" | "cve",
    name: (id: string) => string,
  ) => {
    const values = items.map((item) => item[key]);
    const options = fromValues(
      values.filter((value): value is string => !!value),
      name,
    );
    return values.some((value) => !value)
      ? [{ value: "", label: t("register.unassigned") }, ...options]
      : options;
  };
  const taskOptions = [
    ...(items.some((item) => taskIds(item).length === 0)
      ? [{ value: "", label: t("register.unassigned") }]
      : []),
    ...fromValues(items.flatMap(taskIds), (value) => taskName(value, t)),
  ];
  const config = [
    {
      key: "scope",
      label: t("register.scope"),
      options: scopes.map((value) => ({
        value,
        label: value === "all" ? t("allFindings") : t(`demo.${value}`),
      })),
    },
    {
      key: "severity",
      label: t("columns.severity"),
      options: [
        { value: "all", label: t("allSeverities") },
        { value: "highRisk", label: t("demo.high") },
        ...severities.map((value) => ({
          value,
          label: t(`severity.${value}`),
        })),
      ],
    },
    {
      key: "owner",
      label: t("columns.owner"),
      options: [
        { value: "all", label: t("allOwners") },
        ...fromItems("owner", (value) => value),
      ],
    },
    {
      key: "team",
      label: t("register.team"),
      options: [
        { value: "all", label: t("demo.allDepartments") },
        ...fromItems("team", (value) => teamName(value, t)),
      ],
    },
    {
      key: "status",
      label: t("register.progress"),
      options: [
        { value: "all", label: t("demo.allStatuses") },
        ...statuses.map((value) => ({ value, label: t(`status.${value}`) })),
      ],
    },
    {
      key: "title",
      label: t("register.type"),
      options: [
        { value: "all", label: t("register.allTypes") },
        ...fromItems("title", (value) => typeName(value, t)),
      ],
    },
    {
      key: "handler",
      label: t("register.handler"),
      options: [
        { value: "all", label: t("register.allHandlers") },
        ...fromItems("handler", (value) => value),
      ],
    },
    {
      key: "sort",
      label: t("sortLabel"),
      options: ["severity", "due", "newest"].map((value) => ({
        value,
        label: t(`sort${value[0].toUpperCase()}${value.slice(1)}`),
      })),
    },
  ] as const;
  const extra = [
    {
      key: "ip",
      label: t("ipAddress"),
      allLabel: t("register.allIps"),
      options: fromItems("ip", (value) => value),
    },
    {
      key: "asset",
      label: t("columns.asset"),
      allLabel: t("register.allAssets"),
      options: fromItems("asset", (value) => value),
    },
    {
      key: "cve",
      label: t("register.groupFields.cve"),
      allLabel: t("register.allCves"),
      options: fromItems("cve", (value) => value),
    },
    {
      key: "task",
      label: t("register.groupFields.task"),
      allLabel: t("register.allTasks"),
      options: taskOptions,
    },
  ] as const;
  return (
    <section
      className="sec-panel sec-finding-filters"
      aria-label={t("register.filters")}
    >
      <div
        className="sec-finding-filter-viewport"
        data-start-fade={edges.start}
        data-end-fade={edges.end}
      >
        <div
          className="sec-finding-filter-scroll"
          ref={container}
          tabIndex={0}
          role="group"
          aria-label={t("register.filters")}
        >
          <div className="sec-finding-filter-strip" ref={strip}>
            <div className="sec-search">
              <SearchIcon className="size-4" />
              <Input
                variant="security"
                aria-label={t("searchPlaceholder")}
                placeholder={t("searchPlaceholder")}
                value={filters.search}
                onChange={(event) =>
                  onChange({ ...filters, search: event.target.value })
                }
              />
            </div>
            {extra
              .filter(({ key }) => filters[key] !== "all")
              .map(({ key, label, allLabel, options }) => (
                <SecuritySelect
                  key={key}
                  label={label}
                  value={filters[key]}
                  options={[{ value: "all", label: allLabel }, ...options]}
                  onChange={(value) => onChange({ ...filters, [key]: value })}
                />
              ))}
            {config.map(({ key, label, options }) => (
              <SecuritySelect
                key={key}
                label={label}
                value={filters[key]}
                options={options}
                onChange={(value) => onChange({ ...filters, [key]: value })}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="sec-finding-filter-actions">
        <Button
          type="button"
          variant="security-outline"
          onClick={() => onChange(emptyFilters)}
        >
          {t("clearFilters")}
        </Button>
      </div>
    </section>
  );
}
