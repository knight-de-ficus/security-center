"use client";
import { useRef } from "react";
import useCardElevation from "@/hooks/use-card-elevation";
import { useTranslations } from "next-intl";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import AppSidebar from "@/layout/app-layout/sidebar";
import AppHeader from "@/layout/app-layout/header";
import { usePathname } from "@/i18n/navigation";
import { ArrowUpIcon } from "@/icons";
import PageTransitionProvider from "@/components/common/page-transition";
import PageTransitionContent from "@/components/common/page-transition/content";
export default function SecurityShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("security");
  const pathname = usePathname();
  const businessPage = [
    "/",
    "/trends",
    "/vulnerabilities",
    "/ai-assistant",
  ].includes(pathname);
  const rootRef = useRef<HTMLDivElement>(null);
  useCardElevation(rootRef);
  return (
    <PageTransitionProvider>
      <SidebarProvider ref={rootRef} className="security-app tailadmin-shell">
        <a href="#security-main" className="sec-skip">
          {t("skip")}
        </a>
        <AppSidebar />
        <SidebarInset>
          <AppHeader />
          <PageTransitionContent>
            <div
              id="security-main"
              className="mx-auto w-full max-w-(--breakpoint-2xl) min-w-0 p-4 md:p-6"
            >
              {children}
              {pathname !== "/" && (
                <footer className="sec-footer">
                  {businessPage ? <span /> : <span>{t("footer")}</span>}
                  <a href="#security-main">
                    {t("backTop")}
                    <ArrowUpIcon className="size-3" />
                  </a>
                </footer>
              )}
            </div>
          </PageTransitionContent>
        </SidebarInset>
      </SidebarProvider>
    </PageTransitionProvider>
  );
}
