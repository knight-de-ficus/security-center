"use client";

import { usePageTransition } from ".";

interface NavigationProgressProps {
  className?: string;
}

export default function NavigationProgress({
  className,
}: NavigationProgressProps) {
  const { pending, navigationId } = usePageTransition();
  return (
    <div
      key={navigationId}
      aria-hidden="true"
      data-navigation-progress
      data-state={
        navigationId === 0 ? "idle" : pending ? "loading" : "complete"
      }
      className={className}
    >
      <span />
    </div>
  );
}
