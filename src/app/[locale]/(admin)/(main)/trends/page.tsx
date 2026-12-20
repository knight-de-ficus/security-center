import SecurityTrends from "@/components/main/security/trends";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "仪表盘 | VULN",
  description: "组织风险、趋势、分类与修复绩效",
};
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SecurityTrends />;
}
