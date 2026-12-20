"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  AttachmentIcon,
  ListBulletedIcon,
  TextBoldIcon,
  TextHeadingIcon,
} from "@/icons";
import { Textarea } from "@/components/ui/textarea";

function inline(text: string) {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g)
    .map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**"))
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      if (part.startsWith("`") && part.endsWith("`"))
        return <code key={index}>{part.slice(1, -1)}</code>;
      const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(part);
      if (link)
        return (
          <a
            key={index}
            className="sec-text-link"
            href={link[2]}
            target="_blank"
            rel="noreferrer"
          >
            {link[1]}
          </a>
        );
      return part;
    });
}

function MarkdownPreview({ value }: { value: string }) {
  return (
    <div className="sec-markdown-preview">
      {value
        .split(/\n+/)
        .filter(Boolean)
        .map((line, index) => {
          const heading = /^#{1,6}\s+(.+)$/.exec(line);
          if (heading)
            return (
              <h4 key={index} className="font-semibold">
                {inline(heading[1])}
              </h4>
            );
          return <p key={index}>{inline(line.replace(/^\s*[-*]\s+/, "• "))}</p>;
        })}
    </div>
  );
}

function Attachment({ file, onRemove }: { file: File; onRemove?: () => void }) {
  const t = useTranslations("security.demo");
  const [url, setUrl] = useState("");
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    let active = true;
    queueMicrotask(() => {
      if (active) setUrl(objectUrl);
    });
    return () => {
      active = false;
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);
  const isImage = /^image\/(png|jpeg|gif|webp|avif)$/.test(file.type);
  return (
    <li className="sec-local-attachment">
      {isImage && url && (
        <Image
          src={url}
          alt={file.name}
          unoptimized
          width={360}
          height={200}
          className="h-auto w-full rounded object-contain"
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a
          className="sec-text-link min-w-0 break-all whitespace-normal"
          href={url || undefined}
          download={file.name}
        >
          {file.name}
        </a>
        {onRemove && (
          <Button
            variant="security-ghost"
            size="sm"
            type="button"
            onClick={onRemove}
          >
            {t("removeAttachment")}
          </Button>
        )}
      </div>
    </li>
  );
}

interface MarkdownDetailProps {
  value: string;
  onChange: (value: string) => void;
  attachments: File[];
  onAttachments: (files: File[]) => void;
}

export default function MarkdownDetail({
  value,
  onChange,
  attachments,
  onAttachments,
}: MarkdownDetailProps) {
  const t = useTranslations("security.demo");
  const ui = useTranslations("security.register");
  const [editing, setEditing] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const upload = useRef<HTMLInputElement>(null);
  function addFormatting(prefix: string, suffix = "") {
    const input = editor.current;
    if (!input) return;
    if (value.length + prefix.length + suffix.length > 20000) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    onChange(
      value.slice(0, start) +
        prefix +
        value.slice(start, end) +
        suffix +
        value.slice(end),
    );
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + prefix.length, end + prefix.length);
    });
  }

  return (
    <section className="sec-finding-markdown">
      <div className="sec-finding-markdown-head">
        <h3>{ui("details")}</h3>
        <Button
          type="button"
          variant="security-ghost"
          size="sm"
          onClick={() => setEditing((value) => !value)}
        >
          {editing ? ui("finishEditing") : t("editMarkdown")}
        </Button>
      </div>
      {editing ? (
        <>
          <div
            className="sec-finding-markdown-tools"
            role="group"
            aria-label={ui("formatting")}
          >
            {[
              {
                key: "heading",
                Icon: TextHeadingIcon,
                prefix: "## ",
              },
              {
                key: "bold",
                Icon: TextBoldIcon,
                prefix: "**",
                suffix: "**",
              },
              {
                key: "bullet",
                Icon: ListBulletedIcon,
                prefix: "- ",
              },
            ].map(({ key, Icon, prefix, suffix }) => (
              <Button
                key={key}
                type="button"
                variant="security-ghost"
                size="icon-sm"
                aria-label={ui(key)}
                title={ui(key)}
                onClick={() => addFormatting(prefix, suffix)}
              >
                <Icon className="size-4" aria-hidden="true" />
              </Button>
            ))}
            <Button
              type="button"
              variant="security-ghost"
              size="icon-sm"
              aria-label={ui("attach")}
              title={ui("attach")}
              onClick={() => upload.current?.click()}
            >
              <AttachmentIcon className="size-4" aria-hidden="true" />
            </Button>
            <input
              ref={upload}
              type="file"
              multiple
              hidden
              onChange={(event) => {
                onAttachments([
                  ...attachments,
                  ...Array.from(event.target.files ?? []),
                ]);
                event.target.value = "";
              }}
            />
          </div>
          <Textarea
            ref={editor}
            aria-label={t("detailContent")}
            className="sec-input sec-textarea"
            rows={7}
            value={value}
            maxLength={20000}
            onChange={(event) => onChange(event.target.value)}
          />
        </>
      ) : (
        <div
          className="sec-markdown-click-target"
          onClick={(event) => {
            if (
              !(event.target instanceof Element) ||
              !event.target.closest("a")
            )
              setEditing(true);
          }}
        >
          {value.trim() ? (
            <MarkdownPreview value={value} />
          ) : (
            <p className="sec-demo-muted">{ui("emptyDetails")}</p>
          )}
        </div>
      )}
      {!!attachments.length && (
        <ul className="sec-finding-attachments">
          {attachments.map((file, index) => (
            <Attachment
              key={`${file.name}-${file.lastModified}-${index}`}
              file={file}
              onRemove={
                editing
                  ? () =>
                      onAttachments(
                        attachments.filter((_, position) => position !== index),
                      )
                  : undefined
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}
