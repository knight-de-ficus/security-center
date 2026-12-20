"use client";
import { useEffect, useState } from "react";
export default function useThemeColors(includeTints = false) {
  const [colors, setColors] = useState<Record<string, string>>({});
  useEffect(() => {
    const read = () => {
      const style = getComputedStyle(document.documentElement);
      const names = [
        "data-primary",
        "data-discovered",
        "data-remediated",
        "data-backlog",
        "data-closed",
        "data-net",
        "data-duration",
        "data-total",
        "data-type-injection",
        "data-type-config",
        "data-type-dependency",
        "data-type-credential",
        "data-type-disclosure",
        "data-workflow-open",
        "data-workflow-progress",
        "department-servers",
        "department-network",
        "department-product",
        "department-platform-ops",
        "department-data-ops",
        "department-identity",
        "department-security-ops",
        "department-cloud",
        "department-workplace",
        "department-quality",
        "data-highlight",
        "data-secondary",
        "data-secondary-line",
        "data-violet",
        "data-soft",
        "data-category-1",
        "data-category-2",
        "data-category-3",
        "data-category-4",
        "data-context",
        "data-increase",
        "data-decrease",
        "heat-1",
        "heat-3",
        "heat-5",
        "muted",
        "border",
        "surface",
        "ink",
        "subtle",
        "positive",
        "critical",
        "high",
        "medium",
        "low",
        "heat-2",
        "heat-4",
      ];
      const palette = Object.fromEntries(
        names.map((name) => [
          name,
          style.getPropertyValue(`--color-sec-${name}`).trim(),
        ]),
      );
      if (includeTints) {
        const canvas = document.createElement("canvas");
        canvas.width = 1;
        canvas.height = 1;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (context) {
          for (const name of names.filter((name) =>
            name.startsWith("department-"),
          )) {
            context.fillStyle = "#fff";
            context.fillRect(0, 0, 1, 1);
            context.fillStyle = palette[name];
            context.globalAlpha = 0.56;
            context.fillRect(0, 0, 1, 1);
            context.globalAlpha = 1;
            const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
            palette[`${name}-light`] = `rgb(${r}, ${g}, ${b})`;
          }
        }
      }
      setColors({
        ...palette,
        "radius-small": style.getPropertyValue("--radius-sec-small").trim(),
        "font-family": getComputedStyle(document.body).fontFamily,
      });
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-workspace-font"],
    });
    // Charts measure text themselves; refresh after the real font replaces fallback.
    document.fonts.addEventListener("loadingdone", read);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", read);
    };
  }, [includeTints]);
  return colors;
}
