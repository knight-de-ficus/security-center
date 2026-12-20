"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export const optionalColumns = [
  "severity",
  "asset",
  "owner",
  "status",
  "due",
  "action",
] as const;
export type OptionalColumn = (typeof optionalColumns)[number];

export default function ColumnPicker({
  hidden,
  onChange,
}: {
  hidden: OptionalColumn[];
  onChange: (columns: OptionalColumn[]) => void;
}) {
  const t = useTranslations("security");
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="security-outline" size="sm" />}>
        {t("demo.chooseColumns")}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-48 p-3"
        aria-label={t("demo.chooseColumns")}
      >
        <div className="grid gap-3 text-sm">
          {optionalColumns.map((column) => (
            <label key={column} className="flex items-center gap-2">
              <Checkbox
                checked={!hidden.includes(column)}
                onCheckedChange={(shown) =>
                  onChange(
                    shown
                      ? hidden.filter((value) => value !== column)
                      : [...hidden, column],
                  )
                }
              />
              {t(`columns.${column}`)}
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
