"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DownloadIcon, UploadIcon } from "@/icons";
import SecuritySelect from "../shared/select";
import { severities, statuses } from "../data";
import type { Vulnerability } from "../types";
import ColumnPicker, { type OptionalColumn } from "./column-picker";

export type BulkChanges = Partial<
  Pick<Vulnerability, "severity" | "status" | "owner" | "handler">
>;

interface ToolbarProps {
  checked: number;
  total: number;
  closable: number;
  hiddenColumns: OptionalColumn[];
  onSelectAll: () => void;
  onInvert: () => void;
  onBulk: (changes: BulkChanges) => void;
  onCloseSelected: () => void;
  onColumns: (columns: OptionalColumn[]) => void;
  onImport: (file: File) => Promise<void>;
  onExport: () => void;
}

export default function Toolbar({
  checked,
  total,
  closable,
  hiddenColumns,
  onSelectAll,
  onInvert,
  onBulk,
  onCloseSelected,
  onColumns,
  onImport,
  onExport,
}: ToolbarProps) {
  const t = useTranslations("security");
  const upload = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [changes, setChanges] = useState<BulkChanges>({});
  const [importing, setImporting] = useState(false);
  return (
    <div
      className="sec-panel sec-finding-toolbar"
      role="group"
      aria-label={t("register.actions")}
    >
      <div className="sec-finding-toolbar-group">
        <Button
          variant="security-outline"
          size="sm"
          disabled={!total || checked === total}
          onClick={onSelectAll}
        >
          {t("register.selectAll")}
        </Button>
        <Button
          variant="security-outline"
          size="sm"
          disabled={!total}
          onClick={onInvert}
        >
          {t("register.invert")}
        </Button>
        <Button
          variant="security-outline"
          size="sm"
          disabled={!checked}
          onClick={() => {
            setChanges({});
            setEditing(true);
          }}
        >
          {t("register.bulkEdit")}
        </Button>
        <Button
          variant="security-outline"
          size="sm"
          disabled={!closable}
          onClick={onCloseSelected}
        >
          {t("register.bulkClose")}
        </Button>
        <span className="sec-demo-muted">
          {t("register.checked", { count: checked })}
        </span>
      </div>
      <div className="sec-finding-toolbar-group">
        <ColumnPicker hidden={hiddenColumns} onChange={onColumns} />
        <Button
          variant="security-outline"
          size="sm"
          disabled={importing}
          onClick={() => upload.current?.click()}
        >
          <UploadIcon className="size-4" />
          {t("register.importList")}
        </Button>
        <input
          type="file"
          accept=".csv,text/csv"
          hidden
          ref={upload}
          onChange={async (event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (!file) return;
            setImporting(true);
            try {
              await onImport(file);
            } finally {
              setImporting(false);
            }
          }}
        />
        <Button variant="security-outline" size="sm" onClick={onExport}>
          <DownloadIcon className="size-4" />
          {t("exportList")}
        </Button>
      </div>
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent closeLabel={t("cancel")} className="security-portal">
          <DialogTitle>{t("register.bulkEdit")}</DialogTitle>
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (Object.keys(changes).length) onBulk(changes);
              setEditing(false);
            }}
          >
            <p className="sec-demo-muted">
              {t("register.checked", { count: checked })}
            </p>
            <SecuritySelect
              label={t("columns.severity")}
              value={changes.severity ?? ""}
              onChange={(value) =>
                setChanges((old) => ({
                  ...old,
                  severity: severities.find((level) => level === value),
                }))
              }
              options={[
                { value: "", label: t("register.keepSeverity") },
                ...severities.map((value) => ({
                  value,
                  label: t(`severity.${value}`),
                })),
              ]}
            />
            <SecuritySelect
              label={t("register.progress")}
              value={changes.status ?? ""}
              onChange={(value) =>
                setChanges((old) => ({
                  ...old,
                  status: statuses.find((status) => status === value),
                }))
              }
              options={[
                { value: "", label: t("register.keepProgress") },
                ...statuses.map((value) => ({
                  value,
                  label: t(`status.${value}`),
                })),
              ]}
            />
            <Input
              variant="security"
              maxLength={120}
              aria-label={t("columns.owner")}
              placeholder={t("register.keepOwner")}
              value={changes.owner ?? ""}
              onChange={(event) =>
                setChanges({ ...changes, owner: event.target.value })
              }
            />
            <Input
              variant="security"
              maxLength={120}
              aria-label={t("register.handler")}
              placeholder={t("register.keepHandler")}
              value={changes.handler ?? ""}
              onChange={(event) =>
                setChanges({ ...changes, handler: event.target.value })
              }
            />
            <Button
              type="submit"
              className="justify-self-end"
              variant="security"
              disabled={!Object.values(changes).some((value) => value?.trim())}
            >
              {t("saveChanges")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
