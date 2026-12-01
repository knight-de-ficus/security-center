"use client";
import { useState, useTransition } from "react";
import {
  NavigationContext,
  useOptionalNavigation,
} from "@/context/navigation-context";
interface PageTransitionProviderProps {
  children: React.ReactNode;
}
export default function PageTransitionProvider({
  children,
}: PageTransitionProviderProps) {
  const [pending, startTransition] = useTransition();
  const [navigationId, setNavigationId] = useState(0);
  function run(action: () => void) {
    setNavigationId((id) => id + 1);
    startTransition(action);
  }
  return (
    <NavigationContext value={{ run, pending, navigationId }}>
      {children}
    </NavigationContext>
  );
}
export function usePageTransition() {
  const value = useOptionalNavigation();
  if (!value)
    throw new Error("Page transitions require PageTransitionProvider");
  return value;
}
