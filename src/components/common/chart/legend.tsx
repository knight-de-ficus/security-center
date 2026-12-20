import type { ChartSeries } from "./types";

export default function ChartLegend({
  series,
  kind = "line",
}: {
  series: ChartSeries[];
  kind?: "line" | "bar";
}) {
  return (
    <div className="sec-chart-legend mb-2">
      {series.map((item) => (
        <span key={item.name}>
          <i
            aria-hidden="true"
            className="sec-chart-series-key"
            data-kind={kind}
            data-dashed={item.dashed || undefined}
            style={{
              color: item.colorRole
                ? `var(--color-sec-${item.colorRole})`
                : undefined,
            }}
          />
          {item.name}
        </span>
      ))}
    </div>
  );
}
