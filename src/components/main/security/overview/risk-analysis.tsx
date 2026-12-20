"use client";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowRightIcon, ArrowDownIcon, ArrowUpIcon } from "@/icons";
import SecurityChart from "@/components/common/chart";
import ChartLegend from "@/components/common/chart/legend";
import { chartRoles } from "../chart-roles";
import SecurityBadge from "../shared/badge";
import {
  isActive,
  newFindings,
  remediated,
  severities,
  trendDays,
} from "../data";
import { isUnclosed } from "../demo-data";
import type { Vulnerability } from "../types";
interface RiskAnalysisProps {
  days: number;
  split?: boolean;
  height?: number;
  items: Vulnerability[];
}
export default function RiskAnalysis({
  days,
  items,
  split = false,
  height = split ? 165 : 230,
}: RiskAnalysisProps) {
  const t = useTranslations("security");
  const locale = useLocale();
  const count = (value: number) => new Intl.NumberFormat(locale).format(value);
  const active = items.filter(split ? isUnclosed : isActive);
  const closed = remediated.slice(-days).reduce((a, b) => a + b, 0),
    found = newFindings.slice(-days).reduce((a, b) => a + b, 0);
  const net = closed - found,
    netDown = net >= 0;
  const series = [
    {
      name: t("newFindings"),
      data: newFindings.slice(-days),
      colorRole: split ? chartRoles.discovered : undefined,
    },
    {
      name: t("remediated"),
      data: remediated.slice(-days),
      colorRole: split ? chartRoles.remediated : undefined,
    },
  ];
  const rangeStart = trendDays.at(-days) ?? "",
    rangeEnd = trendDays.at(-1) ?? "";
  return (
    <section
      data-columns={12}
      className={split ? "sec-demo-risk sec-demo-grid" : "sec-analysis-band"}
      aria-label={t("riskChangeTitle")}
    >
      {!split && (
        <div className="sec-band-head">
          <h2>{t("riskChangeTitle")}</h2>
          <span className="sec-band-meta">
            {t("metaRange", { start: rangeStart, end: rangeEnd })} ·{" "}
            {t("unitLabel", { unit: t("units.findings") })}
          </span>
          <Link className="sec-text-link" href="/trends">
            {t("exploreAnalysis")}
            <ArrowRightIcon className="size-4 rtl:rotate-180" />
          </Link>
        </div>
      )}
      <div className={split ? "contents" : "sec-band-columns"}>
        <div
          data-columns={8}
          className={split ? "sec-band-pane sec-panel" : "sec-band-pane"}
        >
          {split ? (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-medium">{t("riskChangeTitle")}</h2>
              <Link className="sec-text-link" href="/trends?view=trend">
                {t("exploreAnalysis")}
                <ArrowRightIcon className="size-4 rtl:rotate-180" />
              </Link>
            </div>
          ) : (
            <h3>{t("analysisTrendTitle")}</h3>
          )}
          <div className="sec-pane-summary">
            <strong>
              {count(net)}
              <span>{t("units.findings")}</span>
            </strong>
            <span className={netDown ? "sec-positive" : "sec-negative"}>
              {netDown ? (
                <ArrowDownIcon className="size-3" />
              ) : (
                <ArrowUpIcon className="size-3" />
              )}
              {netDown
                ? t("netReduction", { days })
                : t("netIncrease", { days })}
            </span>
            {split && <ChartLegend series={series} />}
          </div>
          <SecurityChart
            categories={trendDays.slice(-days)}
            series={series}
            valueLabels={split ? "extremes" : undefined}
            height={height}
            unit={t("units.findings")}
          />
          {!split && (
            <div className="sec-chart-legend">
              <span>
                <i className="sec-legend-dot" />
                {t("newFindings")}
              </span>
              <span>
                <i className="sec-legend-dot secondary" />
                {t("remediated")}
              </span>
            </div>
          )}
          <p className={split ? "sr-only" : "sec-pane-source"}>
            {split
              ? t("metaRange", { start: rangeStart, end: rangeEnd })
              : t("independentHistory")}
          </p>
        </div>
        <div
          data-columns={4}
          className={split ? "sec-band-pane sec-panel" : "sec-band-pane"}
        >
          {split ? (
            <h2 className="mb-3 font-medium">{t("analysisSeverityTitle")}</h2>
          ) : (
            <h3>{t("analysisSeverityTitle")}</h3>
          )}
          <div className="sec-distribution-total">
            <strong>{count(active.length)}</strong>
            <span>{t(split ? "demo.unclosedCount" : "activeFindings")}</span>
          </div>
          <div className="sec-severity-bars">
            {severities.map((s) => {
              const value = active.filter((v) => v.severity === s).length;
              return (
                <div className="sec-severity-row" key={s}>
                  <div>
                    <SecurityBadge severity={s} />
                    <span className="sec-tabular">
                      {value}
                      <small>
                        {count(
                          Math.round((value / (active.length || 1)) * 1000) /
                            10,
                        )}
                        %
                      </small>
                    </span>
                  </div>
                  <div className="sec-bar-track">
                    <span
                      className={`sec-bar-fill sec-fill-${s}`}
                      style={{
                        width: `${(value / (active.length || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
