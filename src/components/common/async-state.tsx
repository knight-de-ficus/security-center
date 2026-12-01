"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
export interface AsyncStateProps {
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}
export default function AsyncState({
  loading,
  error,
  empty,
  emptyMessage,
  onRetry,
  children,
}: AsyncStateProps) {
  const t = useTranslations("template");
  if (loading)
    return (
      <div role="status" aria-busy="true" className="space-y-3 p-4">
        <span className="sr-only">{t("loading")}</span>
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    );
  if (error)
    return (
      <div role="alert" className="space-y-3 p-4">
        <p className="em-description">{error}</p>
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            {t("retry")}
          </Button>
        )}
      </div>
    );
  if (empty)
    return (
      <p role="status" className="em-description p-4">
        {emptyMessage ?? t("empty")}
      </p>
    );
  return <>{children}</>;
}
