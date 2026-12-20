"use client";

// React 19.3 ships ViewTransition; the installed 19.2 types expose it here.
import type {} from "react/canary";
import { ViewTransition } from "react";
import { ChartLoading } from "@/components/common/chart/loading-stage";
import { useOptionalNavigation } from "@/context/navigation-context";
import { usePathname } from "@/i18n/navigation";

interface PageTransitionContentProps {
  children: React.ReactNode;
}

export default function PageTransitionContent({
  children,
}: PageTransitionContentProps) {
  const pathname = usePathname();
  const pending = useOptionalNavigation()?.pending;
  if (pathname !== "/" && pathname !== "/trends") {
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

  // Chart pages reveal their content after the charts mount. A route snapshot
  // would capture the outgoing SVG layers independently of the loading state.
  return (
    <div className="sec-chart-route-stage">
      {pending && <ChartLoading />}
      <div inert={pending} aria-busy={pending}>
        {children}
      </div>
    </div>
  );
}
