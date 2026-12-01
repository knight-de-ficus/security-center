"use client";
import { createContext, useContext } from "react";
export interface NavigationContextValue {
  run: (action: () => void) => void;
  pending: boolean;
  navigationId: number;
}
export const NavigationContext = createContext<NavigationContextValue | null>(
  null,
);
export function useOptionalNavigation() {
  return useContext(NavigationContext);
}
