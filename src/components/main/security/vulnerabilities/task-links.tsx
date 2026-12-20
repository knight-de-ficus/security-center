"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ComponentCard from "@/components/common/component-card";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PlusIcon } from "@/icons";
import type { Vulnerability } from "../types";
import { findingName, taskIds, taskName } from "./workspace-model";

export interface TaskDetails {
  name: string;
  description: string;
}
interface TaskLinksProps {
  task: string;
  items: Vulnerability[];
  details?: TaskDetails;
  onSave: (details: TaskDetails, ids: ReadonlySet<string>) => void;
}

export default function TaskLinks({
  task,
  items,
  details,
  onSave,
}: TaskLinksProps) {
  const t = useTranslations("security");
  const [name, setName] = useState(details?.name ?? taskName(task, t));
  const [description, setDescription] = useState(details?.description ?? "");
  const [ids, setIds] = useState(
    () =>
      new Set(
        items
          .filter((item) => taskIds(item).includes(task))
          .map((item) => item.id),
      ),
  );
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matching = items.filter(
    (item) =>
      !ids.has(item.id) &&
      `${item.id} ${findingName(item, t)} ${item.asset} ${item.ip}`
        .toLowerCase()
        .includes(query),
  );
  const associated = items.filter((item) => ids.has(item.id));
  function changeLink(id: string, add: boolean) {
    setIds((old) => {
      const next = new Set(old);
      if (add) next.add(id);
      else next.delete(id);
      return next;
    });
  }
  return (
    <ComponentCard title={t("register.editTask")} variant="security">
      <form
        className="sec-task-editor"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim())
            onSave({ name: name.trim(), description: description.trim() }, ids);
        }}
      >
        <Field>
          <FieldLabel>{t("register.groupFields.task")}</FieldLabel>
          <Input
            variant="security"
            value={name}
            required
            maxLength={120}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("register.taskDescription")}</FieldLabel>
          <Textarea
            className="sec-input sec-textarea"
            value={description}
            rows={4}
            maxLength={2000}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        <section aria-label={t("register.associatedFindings")}>
          <div className="sec-task-links-heading">
            <h3 className="font-medium">{t("register.associatedFindings")}</h3>
            <Button
              type="button"
              size="sm"
              variant="security-outline"
              aria-expanded={adding}
              onClick={() => setAdding((open) => !open)}
            >
              {adding ? (
                t("register.finishEditing")
              ) : (
                <>
                  <PlusIcon className="size-4" />
                  {t("register.addLink")}
                </>
              )}
            </Button>
          </div>
          {associated.length ? (
            <ul className="sec-task-association-list">
              {associated.map((item) => (
                <li key={item.id} className="sec-task-association-row">
                  <span className="min-w-0 wrap-anywhere">
                    {findingName(item, t)}
                    <small className="sec-record-id">
                      {item.id}
                      {item.ip && ` · ${item.ip}`}
                    </small>
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="security-ghost"
                    aria-label={t("register.unlinkFinding", { id: item.id })}
                    onClick={() => changeLink(item.id, false)}
                  >
                    {t("register.unlink")}
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="sec-demo-muted">{t("register.noAssociations")}</p>
          )}
          {adding && (
            <div className="sec-task-candidates">
              <Input
                variant="security"
                aria-label={t("searchPlaceholder")}
                placeholder={t("searchPlaceholder")}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <ul className="sec-task-association-list">
                {matching.map((item) => (
                  <li key={item.id} className="sec-task-association-row">
                    <span className="min-w-0 wrap-anywhere">
                      {findingName(item, t)}
                      <small className="sec-record-id">
                        {item.id}
                        {item.ip && ` · ${item.ip}`}
                      </small>
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="security-ghost"
                      aria-label={t("register.linkFinding", { id: item.id })}
                      onClick={() => changeLink(item.id, true)}
                    >
                      {t("register.link")}
                    </Button>
                  </li>
                ))}
                {!matching.length && (
                  <li className="sec-demo-muted">{t("noResults")}</li>
                )}
              </ul>
            </div>
          )}
        </section>
        <Button
          type="submit"
          className="justify-self-end"
          variant="security"
          disabled={!name.trim()}
        >
          {t("saveChanges")}
        </Button>
      </form>
    </ComponentCard>
  );
}
