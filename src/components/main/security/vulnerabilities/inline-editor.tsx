"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ComponentCard from "@/components/common/component-card";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { severities, snapshotDate, statuses } from "../data";
import { departments, tasks } from "../demo-data";
import type { Vulnerability } from "../types";
import SecuritySelect from "../shared/select";
import MarkdownDetail from "./markdown-detail";
import { recordFields, type EditableFinding } from "./record-validation";
import {
  dayMs,
  findingName,
  taskName,
  teamName,
  typeIds,
  typeName,
} from "./workspace-model";

interface InlineEditorProps {
  item: Vulnerability | null;
  onSave: (fields: EditableFinding, attachments: File[]) => Promise<void>;
  onProgress: (id: string, text: string) => void;
  onNew: () => void;
  taskTitles: Readonly<Record<string, string>>;
}

export default function InlineEditor({
  item,
  onSave,
  onProgress,
  onNew,
  taskTitles,
}: InlineEditorProps) {
  const t = useTranslations("security");
  const format = useFormatter();
  const [attachments, setAttachments] = useState(item?.attachments ?? []);
  const [filesDirty, setFilesDirty] = useState(false);
  const [progress, setProgress] = useState("");
  const [saveError, setSaveError] = useState(false);
  const known = !!item && t.has(`demo.details.${item.title}`);
  const form = useForm<EditableFinding>({
    resolver: zodResolver(recordFields),
    defaultValues: {
      name: item ? findingName(item, t) : "",
      title: item?.title ?? "",
      severity: item?.severity ?? "medium",
      status: item?.status ?? "open",
      ip: item?.ip ?? "",
      asset: item?.asset ?? "",
      owner: item?.owner ?? "",
      handler: item?.handler ?? "",
      team: item?.team ?? "",
      task: item?.task ?? "",
      riskSource: item?.riskSource ? taskName(item.riskSource, t) : "",
      riskContact: item?.riskContact ?? "",
      cve: item?.cve ?? "",
      score: item?.score ?? 0,
      created: item?.created ?? snapshotDate,
      due:
        item?.due ??
        new Date(Date.parse(snapshotDate) + 14 * dayMs)
          .toISOString()
          .slice(0, 10),
      notes: item?.notes ?? "",
      description:
        item?.description ??
        (known && item
          ? `${t(`demo.details.${item.title}`, { asset: item.asset })}\n\n## ${t("demo.remediation")}\n${t(`demo.advice.${item.title}`)}`
          : ""),
    },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const textFields = [
    ["asset", t("columns.asset")],
    ["ip", "IP"],
    ["owner", t("columns.owner")],
    ["handler", t("register.handler")],
    ["riskSource", t("register.riskSource")],
    ["riskContact", t("demo.riskContact")],
    ["cve", "CVE"],
    ["score", "CVSS"],
    ["created", t("register.created")],
    ["due", t("columns.due")],
  ] as const;
  const options = (
    values: readonly string[],
    map: (value: string) => string,
    current?: string,
    placeholder = t("register.unassigned"),
  ) => [
    { value: "", label: placeholder },
    ...[...new Set(current ? [...values, current] : values)].map((value) => ({
      value,
      label: map(value),
    })),
  ];
  const selects = [
    {
      key: "title",
      label: t("register.type"),
      options: options(
        typeIds,
        (id) => typeName(id, t),
        item?.title,
        t("register.chooseType"),
      ),
    },
    {
      key: "severity",
      label: t("columns.severity"),
      options: severities.map((value) => ({
        value,
        label: t(`severity.${value}`),
      })),
    },
    {
      key: "status",
      label: t("register.progress"),
      options: statuses.map((value) => ({
        value,
        label: t(`status.${value}`),
      })),
    },
    {
      key: "team",
      label: t("register.team"),
      options: options(departments, (id) => teamName(id, t), item?.team),
    },
    {
      key: "task",
      label: t("register.primaryTask"),
      options: options(
        tasks,
        (id) => taskTitles[id] ?? taskName(id, t),
        item?.task,
      ),
    },
  ] as const;
  return (
    <ComponentCard
      title={t(item ? "demo.editor" : "register.newFinding")}
      variant="security"
      action={
        item ? (
          <Button
            type="button"
            size="sm"
            variant="security-ghost"
            onClick={onNew}
          >
            {t("register.newFinding")}
          </Button>
        ) : undefined
      }
    >
      <form
        className="sec-edit-form"
        onSubmit={form.handleSubmit(async (values) => {
          setSaveError(false);
          try {
            await onSave(values, attachments);
            form.reset(values);
            setFilesDirty(false);
          } catch {
            setSaveError(true);
          }
        })}
      >
        {item && <p className="sec-record-id">{item.id}</p>}
        <Field data-invalid={!!errors.name}>
          <FieldLabel>{t("register.findingTitle")}</FieldLabel>
          <Input
            variant="security"
            maxLength={120}
            {...form.register("name")}
          />
          {errors.name && <FieldError>{t("required")}</FieldError>}
        </Field>
        <div className="sec-workspace-form-fields">
          {selects.map(({ key, label, options: choices }) => (
            <Field key={key} data-invalid={!!errors[key]}>
              <FieldLabel>{label}</FieldLabel>
              <Controller
                name={key}
                control={form.control}
                render={({ field }) => (
                  <SecuritySelect
                    label={label}
                    options={choices}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors[key] && <FieldError>{t("required")}</FieldError>}
            </Field>
          ))}
          {textFields.map(([key, label]) => (
            <Field key={key} data-invalid={!!errors[key]}>
              <FieldLabel>{label}</FieldLabel>
              <Input
                variant="security"
                type={
                  key === "created" || key === "due"
                    ? "date"
                    : key === "score"
                      ? "number"
                      : "text"
                }
                min={key === "score" ? 0 : undefined}
                max={key === "score" ? 10 : undefined}
                step={key === "score" ? "0.1" : undefined}
                maxLength={120}
                {...form.register(key, { valueAsNumber: key === "score" })}
              />
              {errors[key] && (
                <FieldError>
                  {t(
                    key === "created" || key === "due"
                      ? "invalidDate"
                      : "register.invalidField",
                  )}
                </FieldError>
              )}
            </Field>
          ))}
        </div>
        <Field data-invalid={!!errors.notes}>
          <FieldLabel>{t("notes")}</FieldLabel>
          <Textarea
            className="sec-input sec-textarea"
            maxLength={2000}
            rows={2}
            {...form.register("notes")}
          />
        </Field>
        <Controller
          name="description"
          control={form.control}
          render={({ field }) => (
            <MarkdownDetail
              value={field.value}
              onChange={field.onChange}
              attachments={attachments}
              onAttachments={(files) => {
                setAttachments(files);
                setFilesDirty(true);
              }}
            />
          )}
        />
        {(isDirty || filesDirty) && (
          <p role="status" className="sec-demo-muted">
            {t("unsavedChanges")}
          </p>
        )}
        {saveError && <p role="alert">{t("register.saveError")}</p>}
        <div className="sec-detail-footer">
          <Button type="submit" variant="security" disabled={isSubmitting}>
            {t(item ? "saveChanges" : "register.createFinding")}
          </Button>
        </div>
      </form>
      {item && (
        <section className="sec-demo-description mt-4">
          <h3 className="mb-3 font-medium">{t("register.timeline")}</h3>
          <Textarea
            aria-label={t("register.progressEntry")}
            placeholder={t("register.progressEntry")}
            className="sec-input sec-textarea"
            rows={3}
            value={progress}
            maxLength={2000}
            onChange={(event) => setProgress(event.target.value)}
          />
          <div className="mt-2 flex justify-end">
            <Button
              type="button"
              variant="security-outline"
              size="sm"
              disabled={!progress.trim() || isSubmitting}
              onClick={() => {
                if (progress.trim()) {
                  onProgress(item.id, progress.trim());
                  setProgress("");
                }
              }}
            >
              {t("register.addProgress")}
            </Button>
          </div>
          {
            <ol className="sec-finding-timeline">
              <li>
                <p>{t("register.createdEntry")}</p>
                <time dateTime={item.created}>{item.created}</time>
              </li>
              {(item.followUps ?? [])
                .slice()
                .sort((a, b) => a.at.localeCompare(b.at))
                .map((entry, index) => (
                  <li key={`${entry.at}-${index}`}>
                    <p>
                      {"text" in entry
                        ? entry.text
                        : t("demo.changedStatus", {
                            from: t(`status.${entry.from}`),
                            to: t(`status.${entry.to}`),
                          })}
                    </p>
                    <time dateTime={entry.at}>
                      {format.dateTime(new Date(entry.at), {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </time>
                  </li>
                ))}
            </ol>
          }
        </section>
      )}
    </ComponentCard>
  );
}
