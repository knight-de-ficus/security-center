"use client";

import { createContext, useContext, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";

interface PageTransitionContextValue {
  navigate: (href: string) => void;
  pending: boolean;
  navigationId: number;
}

const PageTransitionContext = createContext<PageTransitionContextValue | null>(
  null,
);

interface PageTransitionProviderProps {
  children: React.ReactNode;
}

export default function PageTransitionProvider({
  children,
}: PageTransitionProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [navigationId, setNavigationId] = useState(0);

  function navigate(href: string) {
    if (href === pathname && !pending) return;
    setNavigationId((id) => id + 1);
    startTransition(() => router.push(href));
  }

  return (
    <PageTransitionContext value={{ navigate, pending, navigationId }}>
      {children}
    </PageTransitionContext>
  );
}

export function usePageTransition() {
  const context = useContext(PageTransitionContext);
  if (!context)
    throw new Error("Page transitions require PageTransitionProvider");
  return context;
}
