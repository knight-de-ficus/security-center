"use client";
import { useTranslations } from "next-intl";
import SecuritySelect from "../shared/select";
import { severities, statuses } from "../data";
import { departments } from "../demo-data";
import type { DashboardFilters } from "./dashboard-data";

interface ScopeFiltersProps {
  filters: DashboardFilters;
  onChange: (value: DashboardFilters) => void;
}

export default function ScopeFilters({ filters, onChange }: ScopeFiltersProps) {
  const t = useTranslations("security");
  return (
    <div
      className="sec-dashboard-filters"
      role="group"
      aria-label={t("demo.scope")}
    >
      <span className="sec-demo-muted">{t("demo.scope")}</span>
      <SecuritySelect
        label={t("demo.scope")}
        value={filters.department}
        onChange={(department) => onChange({ ...filters, department })}
        options={[
          { value: "all", label: t("demo.allDepartments") },
          ...departments.map((group) => ({
            value: group,
            label: t(`demo.departments.${group}`),
          })),
        ]}
      />
      <SecuritySelect
        label={t("severityFilter")}
        value={filters.severity}
        onChange={(severity) => onChange({ ...filters, severity })}
        options={[
          { value: "all", label: t("allSeverities") },
          ...severities.map((level) => ({
            value: level,
            label: t(`severity.${level}`),
          })),
        ]}
      />
      <SecuritySelect
        label={t("statusFilter")}
        value={filters.status}
        onChange={(status) => onChange({ ...filters, status })}
        options={[
          { value: "all", label: t("demo.allStatuses") },
          ...statuses.map((state) => ({
            value: state,
            label: t(`status.${state}`),
          })),
        ]}
      />
    </div>
  );
}
