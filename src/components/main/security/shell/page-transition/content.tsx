"use client";

// React 19.3 ships ViewTransition; the installed 19.2 types expose it here.
import type {} from "react/canary";
import { ViewTransition } from "react";
import { usePathname } from "@/i18n/navigation";

interface PageTransitionContentProps {
  children: React.ReactNode;
}

export default function PageTransitionContent({
  children,
}: PageTransitionContentProps) {
  const pathname = usePathname();
  return (
    <ViewTransition
      key={pathname}
      name="security-page"
      share="security-page"
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
