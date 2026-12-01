"use client";
import type { ComponentProps } from "react";
import { useLocale } from "next-intl";
import { Link as IntlLink, useRouter, usePathname } from "./navigation-core";
import { useOptionalNavigation } from "@/context/navigation-context";
import { navigationUrl } from "@/utils/navigation-url";
type NavigationLinkProps = ComponentProps<typeof IntlLink>;
export default function NavigationLink({
  href,
  onNavigate,
  replace,
  scroll,
  locale,
  ...props
}: NavigationLinkProps) {
  const navigation = useOptionalNavigation();
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useLocale();
  return (
    <IntlLink
      {...props}
      href={href}
      replace={replace}
      scroll={scroll}
      locale={locale}
      onNavigate={(event) => {
        let cancelled = false;
        onNavigate?.({
          preventDefault: () => {
            cancelled = true;
            event.preventDefault();
          },
        });
        if (cancelled || !navigation) return;
        event.preventDefault();
        if (
          navigationUrl(href, pathname) === pathname &&
          (!locale || locale === currentLocale)
        )
          return;
        navigation.run(() => {
          if (replace)
            router.replace(navigationUrl(href, pathname), { scroll, locale });
          else router.push(navigationUrl(href, pathname), { scroll, locale });
        });
      }}
    />
  );
}
