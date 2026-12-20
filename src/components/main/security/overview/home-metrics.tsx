"use client";
import { useFormatter, useTranslations } from "next-intl";
import MetricSummary from "@/components/common/metric-summary";
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  CheckCircleIcon,
  ClockIcon,
  AiGovernanceLifecycleIcon,
  WarningIcon,
} from "@/icons";
import { Link } from "@/i18n/navigation";
import { getMetrics, snapshotDate } from "../data";
import {
  demoFindings,
  previousFindings,
  isHighRisk,
  isUnclosed,
} from "../demo-data";
import type { Vulnerability } from "../types";

interface HomeMetricsProps {
  currentItems?: Vulnerability[];
  earlierItems?: Vulnerability[];
  organization?: boolean;
  scope?: string;
}

export default function HomeMetrics({
  currentItems = demoFindings,
  earlierItems = previousFindings,
  organization = false,
  scope,
}: HomeMetricsProps) {
  const t = useTranslations("security.demo");
  const format = useFormatter();
  const current = getMetrics(currentItems);
  const previous = getMetrics(earlierItems);
  const metrics = [
    {
      key: "total",
      value: current.total,
      prior: previous.total,
      href: "/vulnerabilities",
      Icon: AiGovernanceLifecycleIcon,
    },
    {
      key: "high",
      value: currentItems.filter(isHighRisk).length,
      prior: earlierItems.filter(isHighRisk).length,
      href: "/vulnerabilities?severity=highRisk",
      Icon: WarningIcon,
    },
    {
      key: "unclosed",
      value: currentItems.filter(isUnclosed).length,
      prior: earlierItems.filter(isUnclosed).length,
      href: "/vulnerabilities?state=unclosed",
      Icon: ClockIcon,
    },
    {
      key: "repairRate",
      value: Math.round(current.rate),
      prior: Math.round(previous.rate),
      href: "/trends?view=performance",
      Icon: CheckCircleIcon,
    },
  ] as const;
  return (
    <MetricSummary
      label={t("metrics")}
      context={
        organization && (
          <>
            <span>{scope ?? t("allDepartments")}</span>
            <span>
              {t("asOf", {
                date: format.dateTime(new Date(`${snapshotDate}T00:00:00Z`), {
                  dateStyle: "medium",
                  timeZone: "UTC",
                }),
              })}
            </span>
          </>
        )
      }
      items={metrics.map(({ key, value, prior, href, Icon }) => {
        const delta = value - prior;
        const tone =
          delta === 0
            ? "neutral"
            : (key === "repairRate" ? delta > 0 : delta < 0)
              ? "positive"
              : "negative";
        const Direction = delta < 0 ? ArrowDownRightIcon : ArrowUpRightIcon;
        const arrow = delta !== 0 && (
          <Direction className="size-3 rtl:-scale-x-100" aria-hidden />
        );
        const label = t(key === "unclosed" ? "unclosedMetric" : key);
        const change = format.number(delta, { signDisplay: "exceptZero" });
        return {
          label,
          value:
            key === "repairRate"
              ? format.number(value / 100, { style: "percent" })
              : format.number(value),
          unit: "",
          lead: true,
          decoration: (
            <Icon
              aria-hidden="true"
              className="sec-metric-watermark"
              data-metric={key}
            />
          ),
          change: (
            <span
              className="sec-demo-delta"
              data-tone={tone}
              title={t("weekComparison")}
              aria-label={t("deltaLabel", {
                value:
                  key === "repairRate"
                    ? t("pointsLong", { value: change })
                    : change,
                tone: t(tone),
              })}
            >
              {key === "repairRate"
                ? format.number(delta / 100, {
                    style: "percent",
                    signDisplay: "exceptZero",
                  })
                : change}
              {arrow}
            </span>
          ),
          action: (
            <Link
              className="sec-metric-overlay-link"
              aria-label={t("viewMetric", { metric: label })}
              href={href}
            />
          ),
        };
      })}
    />
  );
}
