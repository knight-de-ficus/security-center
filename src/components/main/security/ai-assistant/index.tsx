"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowUpIcon, BookmarkIcon } from "@/icons";
import { snapshotDate } from "../data";
import { demoFindings, needsAttention } from "../demo-data";
import PageHeader from "../shared/page-header";
import Answer from "./answer";
import { findKnowledgeTopics, type KnowledgeTopic } from "./knowledge";

const attention = demoFindings.filter(needsAttention);
const overdue = attention.filter((item) => item.due < snapshotDate).length;

interface Turn {
  question: string;
  topics?: KnowledgeTopic[];
}

export default function AiAssistant() {
  const t = useTranslations("security.demo");
  const [knowledgeOn, setKnowledgeOn] = useState(false);
  const [draft, setDraft] = useState("");
  const [questions, setQuestions] = useState<Turn[]>([]);
  const transcript = useRef<HTMLDivElement>(null);
  const turns = [{ question: t("question") }, ...questions];

  return (
    <>
      <PageHeader page="assistant" />
      <section
        className="sec-panel sec-assistant-workspace"
        data-card-elevation
        aria-label={t("conversation")}
      >
        <div
          ref={transcript}
          className="sec-chat-transcript"
          role="log"
          aria-label={t("conversation")}
        >
          <div className="sec-chat-column">
            {turns.map(({ question, topics }, index) => (
              <div className="sec-chat-turn" key={index}>
                <div className="sec-chat-question">
                  <span className="sr-only">{t("you")}</span>
                  <p>{question}</p>
                </div>
                <Answer
                  initial={index === 0}
                  topics={topics}
                  total={attention.length}
                  overdue={overdue}
                />
              </div>
            ))}
          </div>
        </div>
        <form
          className="sec-chat-column sec-chat-composer"
          onSubmit={(event) => {
            event.preventDefault();
            const question = draft.trim();
            if (!question) return;
            setQuestions((messages) => [
              ...messages,
              {
                question,
                topics: knowledgeOn ? findKnowledgeTopics(question) : undefined,
              },
            ]);
            setDraft("");
            requestAnimationFrame(() => {
              if (transcript.current)
                transcript.current.scrollTop = transcript.current.scrollHeight;
            });
          }}
        >
          <Textarea
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label={t("ask")}
            placeholder={t("ask")}
            className="sec-chat-prompt"
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing &&
                event.keyCode !== 229
              ) {
                event.preventDefault();
                if (!event.repeat) event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <div className="sec-chat-composer-actions">
            <Button
              type="button"
              size="sm"
              variant="security-outline"
              className="sec-chat-knowledge"
              aria-pressed={knowledgeOn}
              onClick={() => setKnowledgeOn((on) => !on)}
            >
              <BookmarkIcon className="size-4" aria-hidden="true" />
              {t("knowledgeBase")}
            </Button>
            <Button
              type="submit"
              variant="security"
              size="icon-sm"
              className="sec-chat-send"
              aria-label={t("send")}
              title={t("send")}
              disabled={!draft.trim()}
            >
              <ArrowUpIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </form>
      </section>
    </>
  );
}
