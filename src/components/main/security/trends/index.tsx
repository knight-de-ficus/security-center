"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Chart from "@/components/common/chart";
import ChartLoadingStage, {
  ChartLoading,
} from "@/components/common/chart/loading-stage";
import ComponentCard from "@/components/common/component-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from "../shared/page-header";
import ChartLegend from "@/components/common/chart/legend";
import HomeMetrics from "../overview/home-metrics";
import { demoFindings, previousFindings } from "../demo-data";
import ClassificationShare from "./classification-share";
import ScopeFilters from "./scope-filters";
import TypeDistribution from "./type-distribution";
import {
  dashboardViews,
  getDashboardCharts,
  filterOrganizationItems,
  type DashboardFilters,
  type DashboardView,
} from "./dashboard-data";

interface DashboardChartsProps {
  view: DashboardView;
  filters: DashboardFilters;
}

function DashboardCharts({ view, filters }: DashboardChartsProps) {
  const t = useTranslations("security");
  const charts = useMemo(
    () => getDashboardCharts(view, filters, t),
    [view, filters, t],
  );
  return (
    <>
      {view === "classification" && <ClassificationShare />}
      <div className="sec-demo-grid sec-dashboard-chart-grid">
        {view === "classification" && <TypeDistribution />}
        {charts.map(({ title, description, columns, ...chart }, index) => (
          <ComponentCard
            key={title}
            title={title}
            desc={description}
            variant="security"
            columns={columns ?? ([8, 4, 6, 6] as const)[index]}
            className="sec-dashboard-plot"
          >
            {chart.series.length > 1 && (
              <ChartLegend series={chart.series} kind={chart.kind} />
            )}
            <Chart {...chart} />
          </ComponentCard>
        ))}
      </div>
    </>
  );
}

const chartCounts: Record<DashboardView, number> = {
  organization: 4,
  trend: 3,
  classification: 5,
  performance: 4,
};

function DashboardTabs({ initial }: { initial: DashboardView }) {
  const t = useTranslations("security");
  const [view, setView] = useState(initial);
  const [filters, setFilters] = useState<DashboardFilters>({
    department: "all",
    severity: "all",
    status: "all",
  });
  return (
    <Tabs value={view} onValueChange={setView}>
      <TabsList aria-label={t("pages.trends.title")} className="flex-wrap">
        {dashboardViews.map((view) => (
          <TabsTrigger key={view} value={view}>
            {t(`demo.views.${view}`)}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={view} key={view} className="min-w-0">
        <ChartLoadingStage chartCount={chartCounts[view]}>
          <div className="sec-demo-stack">
            {view === "organization" && (
              <>
                <ScopeFilters filters={filters} onChange={setFilters} />
                <HomeMetrics
                  organization
                  scope={
                    filters.department === "all"
                      ? t("demo.allDepartments")
                      : t(`demo.departments.${filters.department}`)
                  }
                  currentItems={filterOrganizationItems(demoFindings, filters)}
                  earlierItems={filterOrganizationItems(
                    previousFindings,
                    filters,
                  )}
                />
              </>
            )}
            <DashboardCharts view={view} filters={filters} />
          </div>
        </ChartLoadingStage>
      </TabsContent>
    </Tabs>
  );
}

function DashboardViews() {
  const query = useSearchParams();
  const initial =
    dashboardViews.find((view) => view === query.get("view")) ?? "organization";
  return <DashboardTabs key={initial} initial={initial} />;
}

export default function SecurityTrends() {
  return (
    <>
      <PageHeader page="trends" />
      <Suspense fallback={<ChartLoading />}>
        <DashboardViews />
      </Suspense>
    </>
  );
}
