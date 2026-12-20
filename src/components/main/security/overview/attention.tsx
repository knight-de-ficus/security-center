"use client";
import { useFormatter, useTranslations } from "next-intl";
import ComponentCard from "@/components/common/component-card";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { snapshotDate } from "../data";
import { demoFindings, needsAttention } from "../demo-data";
import SecurityBadge from "../shared/badge";

const attentionPath = "/vulnerabilities?state=attention";
const attention = demoFindings
  .filter(needsAttention)
  .sort((a, b) => a.due.localeCompare(b.due) || b.score - a.score);
const items = attention.slice(0, 5);
const remaining = attention.length - items.length;
const solutions = (
  ["outdatedLibrary", "remoteExecution", "accessControl"] as const
).flatMap((type) => {
  const affected = attention.filter((item) => item.title === type);
  if (!affected.length) return [];
  return [
    {
      type,
      count: affected.length,
      hosts: new Set(affected.map((item) => item.ip)).size,
      assets: [...new Set(affected.map((item) => item.asset))],
    },
  ];
});

export default function Attention() {
  const t = useTranslations("security");
  const format = useFormatter();

  return (
    <div className="sec-demo-grid sec-attention-row">
      <div data-columns={6}>
        <ComponentCard variant="security" title={t("demo.attention")}>
          <ul className="sec-demo-rows">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <Link
                    className="sec-vuln-link"
                    href={`/vulnerabilities?ticket=${item.id}`}
                  >
                    {t(`findings.${item.title}`)}
                  </Link>
                  <small className="sec-record-id">
                    {item.id} · {item.asset}
                  </small>
                </div>
                <div className="flex items-center gap-2">
                  <SecurityBadge severity={item.severity} />
                  <span
                    className={item.due < snapshotDate ? "sec-overdue" : ""}
                  >
                    {item.due < snapshotDate
                      ? t("demo.overdue")
                      : t("demo.dueSoon")}{" "}
                    · {item.due}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="sec-attention-more">
            {remaining > 0 && (
              <span className="sec-demo-muted">
                {t("demo.moreAttention", { count: remaining })}
              </span>
            )}
            <Link
              href={attentionPath}
              className={buttonVariants({
                variant: "security-outline",
                size: "sm",
              })}
            >
              {t("demo.openAttentionList")}
            </Link>
          </div>
        </ComponentCard>
      </div>
      <div data-columns={6}>
        <ComponentCard
          variant="security"
          title={t("demo.aiAdvice")}
          action={
            <Link className="sec-text-link" href="/ai-assistant">
              {t("demo.assistant")}
            </Link>
          }
        >
          <ol className="sec-demo-rows">
            {solutions.map(({ type, count, hosts, assets }) => (
              <li key={type} className="sec-attention-solution">
                <Link
                  className="sec-vuln-link"
                  href={`${attentionPath}&type=${type}`}
                >
                  {t(`demo.solutions.${type}.title`)}
                </Link>
                <p className="sec-demo-muted">
                  {t("demo.solutionScope", {
                    count,
                    hosts,
                    assets: format.list(assets, { type: "conjunction" }),
                  })}
                </p>
                <p>{t(`demo.solutions.${type}.action`)}</p>
              </li>
            ))}
          </ol>
        </ComponentCard>
      </div>
    </div>
  );
}
