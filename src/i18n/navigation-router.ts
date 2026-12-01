"use client";
import { useRouter as useIntlRouter } from "./navigation-core";
import { useOptionalNavigation } from "@/context/navigation-context";
export default function useRouter(): ReturnType<typeof useIntlRouter> {
  const router = useIntlRouter();
  const navigation = useOptionalNavigation();
  const run = (action: () => void) =>
    navigation ? navigation.run(action) : action();
  return {
    ...router,
    push: (...args: Parameters<typeof router.push>) =>
      run(() => router.push(...args)),
    replace: (...args: Parameters<typeof router.replace>) =>
      run(() => router.replace(...args)),
    back: () => run(() => router.back()),
    forward: () => run(() => router.forward()),
    refresh: () => run(() => router.refresh()),
  };
}
