"use client";

import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { usePageTransition } from ".";

interface NavigationLinkProps extends Omit<
  ComponentProps<typeof Link>,
  "href" | "onNavigate"
> {
  href: string;
}

export default function NavigationLink({
  href,
  ...props
}: NavigationLinkProps) {
  const { navigate } = usePageTransition();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        navigate(href);
      }}
    />
  );
}
