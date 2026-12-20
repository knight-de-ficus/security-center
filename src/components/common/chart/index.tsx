"use client";
import { useEffect } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions, PointAnnotations } from "apexcharts";
import { useTheme } from "@/context/theme-context";
import { useLocale, useTranslations } from "next-intl";
import useThemeColors from "@/hooks/use-chart-theme";
import AsyncState from "@/components/common/async-state";
import ChartDataTable from "@/components/common/chart-data-table";
import { useChartReady } from "./loading-stage";
import type { ChartSeries } from "./types";
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <div className="sec-chart-loading" aria-busy="true" />,
});
export interface ChartProps {
  unit?: string;
  formatValue?: (value: number) => string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  kind?: "line" | "bar";
  categories: string[];
  series: ChartSeries[];
  valueLabels?: "all" | "extremes";
  barLabelOffsetY?: number;
  yAxisMin?: number;
  yAxisMax?: number;
  matchLabelColor?: boolean;
  showDataTable?: boolean;
  height?: number;
  horizontal?: boolean;
  showAllCategories?: boolean;
  /** Positive balance means more remediations than incoming findings. */
  balance?: boolean;
  zeroLine?: boolean;
}
export default function Chart({
  unit = "",
  formatValue,
  loading = false,
  error,
  onRetry,
  kind = "line",
  categories,
  series,
  height = 260,
  horizontal = false,
  showAllCategories = false,
  balance = false,
  zeroLine = false,
  valueLabels,
  barLabelOffsetY = -9,
  yAxisMin,
  yAxisMax,
  matchLabelColor = false,
  showDataTable = true,
}: ChartProps) {
  const { theme } = useTheme();
  const locale = useLocale();
  const t = useTranslations("template");
  const chartReady = useChartReady();
  const empty = !categories.length || !series.some((s) => s.data.length);
  useEffect(() => {
    if (!loading && (empty || error)) chartReady();
  }, [chartReady, empty, error, loading]);
  const dark = theme === "dark";
  // Identity stays stable across pages and themes. Comparison also uses dashes.
  const palette = useThemeColors(series.some((item) => item.lighten));
  const fallbackColors = [
    palette["data-primary"],
    palette["data-secondary-line"],
    palette["data-category-3"],
    palette["data-category-4"],
  ];
  const colors = series.map(
    (item, index) =>
      palette[item.colorRole ?? ""] ??
      fallbackColors[index % fallbackColors.length],
  );
  const pointLabelRoles =
    kind === "bar" && series.length === 1
      ? series[0].pointColorRoles
      : undefined;
  const labelColors = !matchLabelColor
    ? [palette.ink]
    : pointLabelRoles
      ? pointLabelRoles.map((role) => palette[role] ?? colors[0])
      : colors;
  const customLineStyle = series.some(
    (item) => item.dashed !== undefined || item.colorRole,
  );
  const formatNumber = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
  });
  const positionedLabels =
    kind === "line" &&
    !!valueLabels &&
    series.some((item) => item.data.includes(null));
  const lineLabels = series.map((item) => {
    const values = item.data.filter((value): value is number => value !== null);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return {
      min,
      max,
      lowIndex: item.data.lastIndexOf(min),
      highIndex: item.data.indexOf(max),
    };
  });
  const dateLabel = (value: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? value.slice(5).replace("-", "/")
      : value;
  const axisLabel = (value: string) =>
    dateLabel(
      positionedLabels
        ? (categories[Math.round(Number(value))] ?? "")
        : String(value),
    );
  const pointLabels: PointAnnotations[] = positionedLabels
    ? series.flatMap((item, seriesIndex) => {
        const label = lineLabels[seriesIndex];
        const last = item.data.findLastIndex((value) => value !== null);
        const indexes = item.dashed
          ? [last]
          : label.min === label.max
            ? [label.highIndex]
            : [label.highIndex, label.lowIndex];
        return indexes.flatMap((x) => {
          const value = item.data[x];
          if (value == null) return [];
          return [
            {
              x,
              y: value,
              seriesIndex,
              marker: {
                size: 3,
                fillColor: colors[seriesIndex],
                strokeColor: palette.surface,
              },
              label: {
                text: formatNumber.format(value),
                offsetX: x === 0 ? 12 : x === categories.length - 1 ? -12 : 0,
                offsetY:
                  x === label.lowIndex && label.min !== label.max ? 23 : -3,
                borderColor: "transparent",
                style: {
                  color: palette.ink,
                  background: palette.surface,
                  fontSize: "11px",
                },
              },
            },
          ];
        });
      })
    : [];
  const drawableSeries = series.map(
    ({ name, data, pointColorRoles, lighten }) => ({
      name,
      data: positionedLabels
        ? data.map((y, x) => ({ x, y }))
        : pointColorRoles
          ? data.map((y, index) => ({
              x: categories[index],
              y,
              fillColor:
                palette[
                  lighten
                    ? `${pointColorRoles[index]}-light`
                    : pointColorRoles[index]
                ],
            }))
          : data,
    }),
  );
  const options: ApexOptions = {
    responsive: [
      {
        breakpoint: 640,
        options: {
          xaxis: { tickAmount: 3 },
          grid: {
            padding: {
              top: valueLabels ? 22 : 4,
              right: 8,
              bottom: valueLabels ? 14 : 0,
              left: 8,
            },
          },
        },
      },
    ],
    chart: {
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: palette["font-family"],
      background: "transparent",
      foreColor: palette.muted,
      animations: { enabled: false },
      parentHeightOffset: 0,
      events: { mounted: chartReady },
    },
    colors,
    // ApexCharts merges updates in place. Undefined erases its defaults, while
    // omitted arrays retain annotations from the previous view. Clear explicitly.
    annotations: {
      images: [],
      texts: [],
      points: pointLabels,
      xaxis: [],
      yaxis:
        balance || zeroLine
          ? [{ y: 0, borderColor: palette.muted, strokeDashArray: 0 }]
          : [],
    },
    theme: { mode: dark ? "dark" : "light" },
    dataLabels: {
      enabled: !!valueLabels && !positionedLabels,
      offsetY:
        kind === "line"
          ? ({ seriesIndex, dataPointIndex }) => {
              if (seriesIndex === undefined || dataPointIndex === undefined)
                return -10;
              const label = lineLabels[seriesIndex];
              const value = series[seriesIndex]?.data[dataPointIndex];
              const isLowerSeries =
                value != null &&
                series.some(
                  (other, index) =>
                    index !== seriesIndex &&
                    (other.data[dataPointIndex] ?? -Infinity) > value,
                );
              return label &&
                (isLowerSeries ||
                  (label.min !== label.max &&
                    dataPointIndex === label.lowIndex))
                ? 13
                : -10;
            }
          : horizontal
            ? 0
            : barLabelOffsetY,
      offsetX: horizontal ? 9 : 0,
      formatter: (value, options) => {
        const seriesIndex = options?.seriesIndex;
        const dataPointIndex = options?.dataPointIndex;
        if (typeof value !== "number") return "";
        if (kind === "bar")
          return value !== 0 ? formatNumber.format(value) : "";
        if (valueLabels === "all") return formatNumber.format(value);
        const label =
          seriesIndex === undefined ? undefined : lineLabels[seriesIndex];
        return label &&
          (dataPointIndex === label.highIndex ||
            (label.min !== label.max && dataPointIndex === label.lowIndex))
          ? formatNumber.format(value)
          : "";
      },
      distributed: matchLabelColor && !!pointLabelRoles,
      style: { fontSize: "11px", colors: labelColors },
      background: { enabled: false },
    },
    stroke: {
      curve: "straight",
      width: kind === "line" ? 2 : 0,
      dashArray: customLineStyle
        ? series.map((item) => (item.dashed ? 6 : 0))
        : series.length > 1
          ? [0, 5]
          : 0,
    },
    grid: {
      borderColor: palette.border,
      strokeDashArray: 3,
      padding: {
        top: valueLabels ? 22 : 4,
        right: horizontal ? 28 : 16,
        bottom: valueLabels ? 14 : 0,
        left: 8,
      },
    },
    xaxis: {
      type: positionedLabels ? "numeric" : "category",
      categories: positionedLabels ? [] : categories,
      min: positionedLabels ? 0 : undefined,
      max: positionedLabels ? categories.length - 1 : undefined,
      tickAmount: positionedLabels
        ? 6
        : showAllCategories
          ? Math.max(1, categories.length - 1)
          : 5,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: { fontSize: "12px" },
        rotate: 0,
        hideOverlappingLabels: true,
        formatter: axisLabel,
      },
    },
    yaxis: {
      min:
        yAxisMin ??
        (series.some((s) => s.data.some((v) => v !== null && v < 0))
          ? undefined
          : 0),
      max: yAxisMax,
      labels: {
        style: { fontSize: "12px" },
        formatter: (v) =>
          new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(v),
      },
    },
    legend: { show: false },
    markers: {
      size: 0,
      hover: { size: 4 },
      strokeColors: palette.surface,
    },
    fill: { opacity: 1 },
    plotOptions: {
      bar: {
        horizontal,
        borderRadius: Number.parseFloat(palette["radius-small"]) || 0,
        columnWidth: series.length > 1 && valueLabels ? "68%" : "44%",
        dataLabels: { position: "top" },
        barHeight: "32%",
        colors: {
          backgroundBarColors: [],
          backgroundBarOpacity: 1,
          backgroundBarRadius: 0,
          ranges: balance
            ? [
                {
                  from: -Number.MAX_SAFE_INTEGER,
                  to: -Number.EPSILON,
                  color: palette["data-increase"],
                },
                {
                  from: 0,
                  to: Number.MAX_SAFE_INTEGER,
                  color: palette["data-decrease"],
                },
              ]
            : [],
        },
      },
    },
    tooltip: {
      theme: dark ? "dark" : "light",
      shared: true,
      intersect: false,
      hideEmptySeries: positionedLabels,
      x: {
        formatter: positionedLabels
          ? (value) => axisLabel(String(value))
          : undefined,
      },
      y: {
        formatter: (v) =>
          formatValue
            ? formatValue(v)
            : `${new Intl.NumberFormat(locale).format(v)}${unit ? ` ${unit}` : ""}`,
      },
    },
  };
  return (
    <AsyncState
      loading={loading}
      error={error}
      onRetry={onRetry}
      empty={empty}
      emptyMessage={t("emptyChart")}
    >
      <div
        className="sec-chart"
        role="img"
        aria-label={series
          .map((s) => `${s.name}: ${s.data.join(", ")}`)
          .join("; ")}
      >
        {palette["data-primary"] && (
          <ReactApexChart
            type={kind}
            options={options}
            series={drawableSeries}
            height={height}
          />
        )}
      </div>
      {showDataTable && (
        <ChartDataTable categories={categories} series={series} />
      )}
    </AsyncState>
  );
}
