"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeftIcon, ChevronRightIcon } from "@/icons";
import { demoFindings, tasks } from "../demo-data";
import SecuritySelect from "../shared/select";
import PageHeader from "../shared/page-header";
import type { OptionalColumn } from "./column-picker";
import FilterBar from "./filter-bar";
import GroupedFindings from "./grouped-findings";
import InlineEditor from "./inline-editor";
import VulnerabilityTable from "./vulnerability-table";
import Toolbar, { type BulkChanges } from "./toolbar";
import TaskLinks, { type TaskDetails } from "./task-links";
import { exportFindings, importFindings } from "./csv";
import type { EditableFinding } from "./record-validation";
import {
  emptyFilters,
  filterFindings,
  groupFilters,
  initialFilters,
  nextFindingId,
  taskIds,
  updateFinding,
  views,
  type FindingView,
} from "./workspace-model";

interface WorkspaceProps {
  initialSeverity?: string;
  initialState?: string;
  initialTicket?: string;
  initialView?: string;
  initialType?: string;
}
const pageSizes = [10, 20, 30, 50] as const;

type PendingAction =
  { type: "delete"; id: string } | { type: "close"; ids: string[] };

export default function VulnerabilityWorkspace({
  initialSeverity,
  initialState,
  initialTicket,
  initialView,
  initialType,
}: WorkspaceProps) {
  const t = useTranslations("security");
  const [items, setItems] = useState(demoFindings);
  const [filters, setFilters] = useState(() =>
    initialFilters(initialSeverity, initialState, initialType),
  );
  const [view, setView] = useState<FindingView>(
    () => views.find((view) => view === initialView) ?? "findings",
  );
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [taskDetails, setTaskDetails] = useState<Record<string, TaskDetails>>(
    {},
  );
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [editorRevision, setEditorRevision] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState<(typeof pageSizes)[number]>(20);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialTicket ?? null,
  );
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const [hiddenColumns, setHiddenColumns] = useState<OptionalColumn[]>([]);
  const [notice, setNotice] = useState("");
  const editor = useRef<HTMLElement>(null);
  const itemsAfterImport = useRef(items);
  useEffect(() => {
    itemsAfterImport.current = items;
  }, [items]);

  const taskTitles = Object.fromEntries(
    Object.entries(taskDetails).map(([task, details]) => [task, details.name]),
  );
  const selected = items.find((item) => item.id === selectedId) ?? null;
  const results = filterFindings(items, filters, t);
  const selection = new Set(
    results.filter((item) => checked.has(item.id)).map((item) => item.id),
  );
  const closable = results
    .filter((item) => selection.has(item.id) && item.status !== "closed")
    .map((item) => item.id);
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const pageIndex = Math.min(page, pages - 1);
  const shown = results.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

  function resetSelection() {
    setPage(0);
    setChecked(new Set());
  }
  function select(id: string) {
    setSelectedId(id);
    if (window.matchMedia("(width < 1024px)").matches) editor.current?.focus();
  }
  function toggleCheck(id: string) {
    setChecked((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  async function save(fields: EditableFinding, attachments: File[]) {
    if (selected) {
      setItems((current) =>
        current.map((item) =>
          item.id === selected.id
            ? updateFinding(item, {
                ...item,
                ...fields,
                attachments,
                linkedTasks: taskIds(item).filter(
                  (task) => task !== item.task && task !== fields.task,
                ),
              })
            : item,
        ),
      );
      setNotice(t("demo.saved", { id: selected.id }));
      return;
    }
    const id = nextFindingId(items);
    setItems((current) => [{ id, ...fields, attachments }, ...current]);
    setSelectedId(id);
    setNotice(t("register.createdNotice", { id }));
  }
  function updateBulk(changes: BulkChanges) {
    const clean = Object.fromEntries(
      Object.entries(changes).flatMap(([key, value]) =>
        value?.trim() ? [[key, value.trim()]] : [],
      ),
    );
    setItems((current) =>
      current.map((item) =>
        selection.has(item.id)
          ? updateFinding(item, { ...item, ...clean })
          : item,
      ),
    );
    if (selectedId && selection.has(selectedId))
      setEditorRevision((value) => value + 1);
    setChecked(new Set());
    setNotice(t("register.bulkNotice", { count: selection.size }));
  }
  async function importCsv(file: File) {
    try {
      const incoming = importFindings(
        await file.text(),
        itemsAfterImport.current,
      );
      setItems((current) => [
        ...incoming.items.filter(
          (item) => !current.some(({ id }) => id === item.id),
        ),
        ...current,
      ]);
      setNotice(
        t("register.importNotice", {
          count: incoming.items.length,
          skipped: incoming.skipped,
        }),
      );
      setPage(0);
    } catch {
      setNotice(t("register.importError"));
    }
  }
  function saveTask(
    task: string,
    details: TaskDetails,
    ids: ReadonlySet<string>,
  ) {
    setTaskDetails((current) => ({ ...current, [task]: details }));
    setItems((current) =>
      current.map((item) => {
        const held = taskIds(item);
        const shouldLink = ids.has(item.id);
        if (shouldLink === held.includes(task)) return item;
        const [primary, ...other] = shouldLink
          ? [...held, task]
          : held.filter((id) => id !== task);
        return { ...item, task: primary ?? "", linkedTasks: other };
      }),
    );
    setNotice(t("register.taskSaved", { count: ids.size }));
  }

  function confirmAction() {
    if (!pending) return;
    if (pending.type === "delete") {
      const { id } = pending;
      setItems((current) => current.filter((item) => item.id !== id));
      if (selectedId === id) setSelectedId(null);
      setChecked(
        (current) => new Set([...current].filter((item) => item !== id)),
      );
      setNotice(t("register.deletedNotice", { id }));
    } else {
      const ids = new Set(pending.ids);
      setItems((current) =>
        current.map((item) =>
          ids.has(item.id)
            ? updateFinding(item, { ...item, status: "closed" })
            : item,
        ),
      );
      if (selectedId && ids.has(selectedId))
        setEditorRevision((value) => value + 1);
      setChecked(new Set());
      setNotice(t("register.closedNotice", { count: ids.size }));
    }
    setPending(null);
  }

  function togglePage() {
    setChecked((current) => {
      const next = new Set(current);
      const deselect = shown.every((item) => next.has(item.id));
      for (const { id } of shown) {
        if (deselect) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  }

  return (
    <>
      <PageHeader page="vulnerabilities" />
      <Tabs
        value={view}
        onValueChange={(value) => {
          const next = views.find((option) => option === value);
          if (!next) return;
          setView(next);
          setEditingTask(next === "task" ? tasks[0] : null);
          setSelectedId(null);
          resetSelection();
        }}
      >
        <TabsList aria-label={t("demo.findingViews")} className="flex-wrap">
          {views.map((option) => (
            <TabsTrigger key={option} value={option}>
              {t(`register.views.${option}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent
          value={view}
          className="sec-vulnerability-workspace min-w-0"
        >
          {view !== "findings" ? (
            <div
              className={
                view === "task"
                  ? "sec-demo-grid sec-register-layout"
                  : undefined
              }
            >
              <div data-columns={view === "task" ? 8 : 12}>
                <GroupedFindings
                  items={items}
                  view={view}
                  onGroup={(id) => {
                    setView("findings");
                    setFilters({ ...emptyFilters, ...groupFilters(view, id) });
                    setSelectedId(null);
                    resetSelection();
                  }}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    if (window.matchMedia("(width < 1024px)").matches)
                      editor.current?.focus();
                  }}
                  taskTitles={taskTitles}
                  selectedTask={editingTask}
                />
              </div>
              {view === "task" && editingTask !== null && (
                <aside
                  className="sec-demo-editor sec-workspace-editor"
                  data-columns={4}
                  aria-label={t("register.editTask")}
                  tabIndex={-1}
                  ref={editor}
                >
                  <TaskLinks
                    key={editingTask}
                    task={editingTask}
                    items={items}
                    details={taskDetails[editingTask]}
                    onSave={(details, ids) =>
                      saveTask(editingTask, details, ids)
                    }
                  />
                </aside>
              )}
            </div>
          ) : (
            <div className="sec-demo-grid sec-register-layout">
              <div data-columns={8} className="sec-register-list-pane">
                <FilterBar
                  items={items}
                  filters={filters}
                  onChange={(next) => {
                    setFilters(next);
                    resetSelection();
                  }}
                />
                <Toolbar
                  checked={selection.size}
                  total={results.length}
                  hiddenColumns={hiddenColumns}
                  onSelectAll={() =>
                    setChecked(new Set(results.map((item) => item.id)))
                  }
                  onInvert={() =>
                    setChecked(
                      new Set(
                        results
                          .filter((item) => !selection.has(item.id))
                          .map((item) => item.id),
                      ),
                    )
                  }
                  onBulk={updateBulk}
                  closable={closable.length}
                  onCloseSelected={() =>
                    setPending({ type: "close", ids: closable })
                  }
                  onColumns={setHiddenColumns}
                  onImport={importCsv}
                  onExport={() => {
                    exportFindings(results, t);
                    setNotice(t("exportedNotice", { count: results.length }));
                  }}
                />
                <div className="sec-register">
                  <VulnerabilityTable
                    items={shown}
                    workspace
                    selectedId={selected?.id}
                    onSelect={(item) => select(item.id)}
                    hiddenColumns={hiddenColumns}
                    checkedIds={checked}
                    onCheck={toggleCheck}
                    onCheckPage={togglePage}
                    onDelete={(item) =>
                      setPending({ type: "delete", id: item.id })
                    }
                  />
                  {!shown.length && (
                    <div className="sec-empty">
                      <h2>{t("noResults")}</h2>
                      <p>{t("noResultsDescription")}</p>
                    </div>
                  )}
                  <div className="sec-pagination">
                    <p>
                      {t("pagination", {
                        from: results.length ? pageIndex * pageSize + 1 : 0,
                        to: Math.min(
                          (pageIndex + 1) * pageSize,
                          results.length,
                        ),
                        total: results.length,
                      })}
                    </p>
                    <div className="sec-finding-page-controls">
                      <SecuritySelect
                        label={t("register.pageSize")}
                        value={String(pageSize)}
                        options={pageSizes.map((size) => ({
                          value: String(size),
                          label: t("register.rowsPerPage", { count: size }),
                        }))}
                        onChange={(value) => {
                          const size = pageSizes.find(
                            (item) => String(item) === value,
                          );
                          if (size) {
                            setPageSize(size);
                            setPage(0);
                          }
                        }}
                      />
                      <Button
                        variant="security-outline"
                        size="icon-sm"
                        aria-label={t("previousPage")}
                        disabled={pageIndex === 0}
                        onClick={() => setPage(pageIndex - 1)}
                      >
                        <ChevronLeftIcon className="size-4 rtl:rotate-180" />
                      </Button>
                      <span>
                        {pageIndex + 1} / {pages}
                      </span>
                      <Button
                        variant="security-outline"
                        size="icon-sm"
                        aria-label={t("nextPage")}
                        disabled={pageIndex + 1 >= pages}
                        onClick={() => setPage(pageIndex + 1)}
                      >
                        <ChevronRightIcon className="size-4 rtl:rotate-180" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <aside
                className="sec-demo-editor sec-workspace-editor"
                data-columns={4}
                tabIndex={-1}
                ref={editor}
                aria-label={t(selected ? "demo.editor" : "register.newFinding")}
              >
                <InlineEditor
                  key={`${selected?.id ?? "new"}-${editorRevision}`}
                  taskTitles={taskTitles}
                  item={selected}
                  onSave={save}
                  onNew={() => setSelectedId(null)}
                  onProgress={(id, progress) =>
                    setItems((current) =>
                      current.map((item) =>
                        item.id === id
                          ? {
                              ...item,
                              followUps: [
                                ...(item.followUps ?? []),
                                {
                                  text: progress,
                                  at: new Date().toISOString(),
                                },
                              ],
                            }
                          : item,
                      ),
                    )
                  }
                />
              </aside>
            </div>
          )}
        </TabsContent>
      </Tabs>
      <Dialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <DialogContent closeLabel={t("cancel")} className="security-portal">
          {pending && (
            <>
              <DialogTitle>
                {t(
                  pending.type === "delete"
                    ? "register.delete"
                    : "register.bulkClose",
                )}
              </DialogTitle>
              <DialogDescription>
                {pending.type === "delete"
                  ? t("register.confirmDelete", { id: pending.id })
                  : t("register.confirmClose", { count: pending.ids.length })}
              </DialogDescription>
              <div className="mt-4 flex justify-end gap-2">
                <Button
                  variant="security-outline"
                  onClick={() => setPending(null)}
                >
                  {t("cancel")}
                </Button>
                <Button variant="security" onClick={confirmAction}>
                  {t(
                    pending.type === "delete"
                      ? "register.delete"
                      : "register.closeSelected",
                  )}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      <p className="sec-notice" role="status">
        {notice}
      </p>
    </>
  );
}
