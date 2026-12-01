"use client";
import { useTranslations } from "next-intl";
import Chart, { type ChartProps } from "@/components/common/chart";
export default function SecurityChart(props: ChartProps) {
  const t = useTranslations("security");
  return <Chart unit={t("units.findings")} {...props} />;
}
