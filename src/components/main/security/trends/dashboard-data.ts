import type { ChartProps } from "@/components/common/chart";
import type { ChartSeries } from "@/components/common/chart/types";
import { chartRoles, typeRoles } from "../chart-roles";
import {
  newFindings,
  remediated,
  severities,
  statuses,
  trendDays,
  weeklyMttr,
} from "../data";
import {
  departments,
  demoFindings,
  isHighRisk,
  isUnclosed,
} from "../demo-data";
import { projectFlows } from "./forecast";
import type { Vulnerability } from "../types";

export const dashboardViews = [
  "organization",
  "trend",
  "classification",
  "performance",
] as const;
export type DashboardView = (typeof dashboardViews)[number];

interface DashboardChart extends ChartProps {
  title: string;
  description?: string;
  columns?: 4 | 6 | 8 | 12;
}

export interface DashboardFilters {
  department: string;
  severity: string;
  status: string;
}

type Translate = (key: string) => string;
const volume = newFindings.map((value, index) => value - remediated[index]);
const findingsByType = new Map<string, Vulnerability[]>();
for (const item of demoFindings) {
  const items = findingsByType.get(item.title);
  if (items) items.push(item);
  else findingsByType.set(item.title, [item]);
}
export const findingTypeCounts = Array.from(
  findingsByType,
  ([type, items]) => ({
    type,
    role: typeRoles[type] ?? chartRoles.total,
    total: items.length,
    unclosed: items.filter(isUnclosed).length,
  }),
).sort((a, b) => b.total - a.total);
const statusRoles = [
  chartRoles.open,
  chartRoles.inProgress,
  chartRoles.remediated,
  chartRoles.closed,
];

export function filterOrganizationItems(
  items: Vulnerability[],
  { department, severity, status }: DashboardFilters,
) {
  return items.filter(
    (item) =>
      (department === "all" || item.team === department) &&
      (severity === "all" || item.severity === severity) &&
      (status === "all" || item.status === status),
  );
}

export function getDashboardCharts(
  view: DashboardView,
  filters: DashboardFilters,
  t: Translate,
): DashboardChart[] {
  const { department } = filters;
  const groups = department === "all" ? departments : [department];
  const departmentNames = (ids: readonly string[]) =>
    ids.map((id) => t(`demo.departments.${id}`));
  const severityLabels = severities.map((level) => t(`severity.${level}`));
  const countByDepartment = (
    ids: readonly string[],
    items: Vulnerability[],
    filter: (item: Vulnerability) => boolean,
  ) =>
    ids.map(
      (id) => items.filter((item) => item.team === id && filter(item)).length,
    );
  const countBySeverity = (
    items: Vulnerability[],
    filter: (item: Vulnerability) => boolean,
  ) =>
    severities.map(
      (level) =>
        items.filter((item) => item.severity === level && filter(item)).length,
    );
  const count = t("demo.findingsUnit");
  const weeks = ["10/26", "11/02", "11/09", "11/16"];
  const series = (
    name: string,
    data: (number | null)[],
    colorRole: string,
  ): ChartSeries => ({ name: t(name), data, colorRole });
  const bar = (
    title: string,
    categories: string[],
    series: ChartSeries[],
    unit = count,
  ): DashboardChart => ({
    title: t(`demo.${title}`),
    categories,
    series,
    kind: "bar",
    unit,
    showAllCategories: true,
    valueLabels: "all",
  });
  switch (view) {
    case "organization": {
      const scoped = filterOrganizationItems(demoFindings, filters);
      return [
        bar("orgWorkload", departmentNames(groups), [
          series(
            "demo.unclosed",
            countByDepartment(groups, scoped, isUnclosed),
            chartRoles.backlog,
          ),
          series(
            "status.closed",
            countByDepartment(groups, scoped, (item) => !isUnclosed(item)),
            chartRoles.closed,
          ),
        ]),
        bar("orgSeverity", severityLabels, [
          {
            ...series(
              "demo.unclosed",
              countBySeverity(scoped, isUnclosed),
              chartRoles.backlog,
            ),
            pointColorRoles: severities,
          },
        ]),
        bar(
          "orgWorkflow",
          statuses.map((state) => t(`status.${state}`)),
          [
            {
              ...series(
                "demo.total",
                statuses.map(
                  (state) =>
                    scoped.filter((item) => item.status === state).length,
                ),
                chartRoles.total,
              ),
              pointColorRoles: statusRoles,
            },
          ],
        ),
        bar("orgHighRisk", severityLabels.slice(0, 2), [
          {
            ...series(
              "demo.unclosed",
              countBySeverity(scoped, isUnclosed).slice(0, 2),
              chartRoles.backlog,
            ),
            pointColorRoles: severities.slice(0, 2),
          },
        ]),
      ];
    }
    case "trend": {
      const remaining = demoFindings.filter(isUnclosed).length;
      const forecast = projectFlows(remaining);
      const historicalBacklog = trendDays.map(
        (_, index) =>
          remaining -
          volume.slice(index + 1).reduce((sum, value) => sum + value, 0),
      );
      const predicted = (
        name: string,
        actual: number[],
        future: number[],
        role: string,
      ): ChartSeries => ({
        ...series(
          name,
          [...trendDays.slice(1).map(() => null), actual.at(-1)!, ...future],
          role,
        ),
        dashed: true,
      });
      const history = (name: string, actual: number[], role: string) =>
        series(name, [...actual, ...forecast.map(() => null)], role);
      return [
        {
          title: t("demo.flowAndForecast"),
          description: t("demo.forecastMethod"),
          columns: 12,
          categories: [...trendDays, ...forecast.map((day) => day.date)],
          unit: count,
          valueLabels: "extremes",
          series: [
            history("newFindings", newFindings, chartRoles.discovered),
            history("remediated", remediated, chartRoles.remediated),
            history("demo.unclosed", historicalBacklog, chartRoles.backlog),
            predicted(
              "demo.forecastDiscovered",
              newFindings,
              forecast.map((day) => day.arrivals),
              chartRoles.discovered,
            ),
            predicted(
              "demo.forecastRemediated",
              remediated,
              forecast.map((day) => day.repairs),
              chartRoles.remediated,
            ),
            predicted(
              "demo.forecastSeries",
              historicalBacklog,
              forecast.map((day) => day.backlog),
              chartRoles.backlog,
            ),
          ],
        },
        {
          ...bar("netInflow", trendDays, [
            {
              ...series("demo.netInflow", volume, chartRoles.net),
              pointColorRoles: volume.map((value) =>
                value > 0
                  ? "data-increase"
                  : value < 0
                    ? "data-decrease"
                    : chartRoles.net,
              ),
            },
          ]),
          columns: 6,
          zeroLine: true,
          barLabelOffsetY: -28,
          yAxisMin: Math.min(0, ...volume) - 3,
          yAxisMax: Math.max(0, ...volume) + 4,
          matchLabelColor: true,
          showAllCategories: false,
        },
        {
          title: t("demo.recentFlow"),
          columns: 6,
          categories: trendDays.slice(-7),
          valueLabels: "all",
          matchLabelColor: true,
          showAllCategories: true,
          series: [
            series("newFindings", newFindings.slice(-7), chartRoles.discovered),
            series("remediated", remediated.slice(-7), chartRoles.remediated),
          ],
          unit: count,
        },
      ];
    }
    case "classification":
      return [
        {
          ...bar("classSeverity", severityLabels, [
            {
              ...series(
                "demo.total",
                countBySeverity(demoFindings, () => true),
                chartRoles.total,
              ),
              pointColorRoles: severities,
            },
          ]),
          columns: 4,
        },
        {
          ...bar("classStatus", severityLabels, [
            series(
              "demo.unclosed",
              countBySeverity(demoFindings, isUnclosed),
              chartRoles.backlog,
            ),
            series(
              "status.closed",
              countBySeverity(demoFindings, (item) => !isUnclosed(item)),
              chartRoles.closed,
            ),
          ]),
          columns: 6,
        },
        {
          ...bar("classRisk", departmentNames(departments), [
            series(
              "demo.high",
              countByDepartment(departments, demoFindings, isHighRisk),
              "high",
            ),
          ]),
          columns: 6,
        },
      ];
    case "performance":
      return [
        {
          title: t("demo.perfSpeed"),
          categories: weeks,
          series: [series("mttr", weeklyMttr, chartRoles.duration)],
          unit: t("units.days"),
          valueLabels: "all",
          columns: 8,
          height: 310,
        },
        bar("perfVolume", weeks, [
          series(
            "remediated",
            weeks.map((_, week) =>
              remediated
                .slice(2 + week * 7, 9 + week * 7)
                .reduce((sum, value) => sum + value, 0),
            ),
            chartRoles.remediated,
          ),
        ]),
        bar(
          "perfRate",
          departmentNames(departments),
          [
            series(
              "demo.repairRate",
              departments.map((group) => {
                const team = demoFindings.filter((item) => item.team === group);
                return Math.round(
                  (100 *
                    team.filter(
                      (item) =>
                        item.status === "resolved" || item.status === "closed",
                    ).length) /
                    team.length,
                );
              }),
              chartRoles.remediated,
            ),
          ],
          "%",
        ),
        bar("perfOverdue", departmentNames(departments), [
          series(
            "demo.overdue",
            countByDepartment(
              departments,
              demoFindings,
              (item) => isUnclosed(item) && item.due < trendDays.at(-1)!,
            ),
            "critical",
          ),
        ]),
      ];
  }
}
