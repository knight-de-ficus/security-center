"use client";
import dynamic from "next/dynamic";
import { useFormatter, useTranslations } from "next-intl";
import ComponentCard from "@/components/common/component-card";
import { useChartReady } from "@/components/common/chart/loading-stage";
import useThemeColors from "@/hooks/use-chart-theme";
import { severities } from "../data";
import { demoFindings, isUnclosed } from "../demo-data";
import { findingTypeCounts } from "./dashboard-data";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

interface DistributionItem {
  label: string;
  value: number;
  role: string;
}

function DistributionDonut({ data }: { data: DistributionItem[] }) {
  const palette = useThemeColors();
  const chartReady = useChartReady();
  if (!palette.ink) return null;
  return (
    <div aria-hidden="true">
      <ReactApexChart
        type="donut"
        height={194}
        series={data.map((item) => item.value)}
        options={{
          chart: {
            animations: { enabled: false },
            toolbar: { show: false },
            foreColor: palette.ink,
            fontFamily: palette["font-family"],
            events: { mounted: chartReady },
          },
          labels: data.map((item) => item.label),
          colors: data.map((item) => palette[item.role]),
          stroke: { colors: [palette.surface], width: 2 },
          legend: { show: false },
          dataLabels: { enabled: false },
          tooltip: { enabled: false },
          plotOptions: { pie: { donut: { size: "66%" } } },
        }}
      />
    </div>
  );
}

export default function ClassificationShare() {
  const t = useTranslations("security");
  const format = useFormatter();
  const open = demoFindings.filter(isUnclosed);
  const charts = [
    {
      title: t("demo.severityShare"),
      data: severities.map((key) => ({
        label: t(`severity.${key}`),
        value: open.filter((item) => item.severity === key).length,
        role: key,
      })),
    },
    {
      title: t("demo.typeShare"),
      data: findingTypeCounts
        .filter(({ unclosed }) => unclosed > 0)
        .map(({ type, role, unclosed }) => ({
          label: t(`findings.${type}`),
          value: unclosed,
          role,
        })),
    },
  ];
  return (
    <div className="sec-demo-grid sec-dashboard-chart-grid">
      {charts.map(({ title, data }) => (
        <ComponentCard key={title} title={title} columns={6} variant="security">
          <div className="sec-classification-share">
            <DistributionDonut data={data} />
            <ul className="sec-share-list">
              {data.map((item) => (
                <li key={item.label}>
                  <i
                    aria-hidden
                    className="sec-chart-series-key"
                    data-kind="bar"
                    style={{ color: `var(--color-sec-${item.role})` }}
                  />
                  <span>{item.label}</span>
                  <strong>
                    {item.value} ·{" "}
                    {format.number(item.value / open.length, {
                      style: "percent",
                      maximumFractionDigits: 1,
                    })}
                  </strong>
                </li>
              ))}
            </ul>
          </div>
        </ComponentCard>
      ))}
    </div>
  );
}
