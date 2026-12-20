"use client";
import { useTranslations } from "next-intl";
import Chart from "@/components/common/chart";
import ComponentCard from "@/components/common/component-card";
import { Link } from "@/i18n/navigation";
import {
  departments,
  demoFindings,
  previousFindings,
  isUnclosed,
} from "../demo-data";

export default function DepartmentComparison({ height }: { height: number }) {
  const t = useTranslations("security.demo");
  const pointColorRoles = departments.map(
    (department) =>
      `department-${department.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
  );
  const totals = (findings: typeof demoFindings) =>
    departments.map(
      (department) =>
        findings.filter((item) => item.team === department && isUnclosed(item))
          .length,
    );
  const lastWeek = totals(previousFindings);
  const thisWeek = totals(demoFindings);
  return (
    <ComponentCard
      title={t("departmentComparison")}
      variant="security"
      action={
        <div className="sec-department-heading-actions">
          <div className="sec-chart-legend">
            <span>
              <i
                className="sec-chart-series-key sec-chart-comparison-key"
                data-kind="bar"
              />
              {t("lastWeek")}
            </span>
            <span>
              <i className="sec-chart-series-key" data-kind="bar" />
              {t("thisWeek")}
            </span>
          </div>
          <Link className="sec-text-link" href="/vulnerabilities?view=team">
            {t("openDepartmentView")}
          </Link>
        </div>
      }
    >
      <Chart
        kind="bar"
        showAllCategories
        showDataTable={false}
        valueLabels="all"
        barLabelOffsetY={-27}
        yAxisMax={Math.max(1, ...lastWeek, ...thisWeek) + 2}
        height={height}
        unit={t("findingsUnit")}
        categories={departments.map((department) =>
          t(`departments.${department}`),
        )}
        series={[
          {
            name: t("lastWeek"),
            pointColorRoles,
            lighten: true,
            data: lastWeek,
          },
          {
            name: t("thisWeek"),
            pointColorRoles,
            data: thisWeek,
          },
        ]}
      />
    </ComponentCard>
  );
}
