"use client";

import { useTranslations } from "next-intl";
import { BookmarkIcon } from "@/icons";
import type { KnowledgeTopic } from "./knowledge";

const remediationPlan = ["prioritize", "coordinate", "verify"] as const;

interface AnswerProps {
  initial?: boolean;
  topics?: KnowledgeTopic[];
  total: number;
  overdue: number;
}

export default function Answer({
  initial = false,
  topics,
  total,
  overdue,
}: AnswerProps) {
  const t = useTranslations("security.demo");
  const steps = initial ? remediationPlan : (topics ?? []);

  return (
    <div className="sec-chat-reply">
      <span className="sr-only">{t("assistant")}</span>
      {topics && (
        <div className="sec-chat-source-note">
          <BookmarkIcon aria-hidden="true" className="size-4" />
          {topics.length
            ? t("knowledgeMatches", { count: topics.length })
            : t("knowledgeEmpty")}
        </div>
      )}
      <p>
        {t(initial ? "answer" : steps.length ? "knowledgeAnswer" : "followUp")}
      </p>
      {initial && <p>{t("adviceOverview", { total, overdue })}</p>}
      {!!steps.length && (
        <ul className="sec-chat-answer-list">
          {steps.map((step) => (
            <li key={step}>
              <strong className="font-medium">{t(`plan.${step}.title`)}</strong>
              <p>{t(`plan.${step}.body`)}</p>
            </li>
          ))}
        </ul>
      )}
      {!!topics?.length && (
        <details className="sec-chat-sources">
          <summary>{t("knowledgeSources", { count: topics.length })}</summary>
          <ul>
            {topics.map((topic) => (
              <li key={topic}>{t(`knowledgeEntries.${topic}`)}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
