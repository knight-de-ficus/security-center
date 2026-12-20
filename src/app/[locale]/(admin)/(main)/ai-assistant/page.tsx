import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import AiAssistant from "@/components/main/security/ai-assistant";

export const metadata: Metadata = { title: "AI 助手 | VULN" };

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AiAssistant />;
}
