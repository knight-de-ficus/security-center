"use client";

import { Warning } from "@carbon/icons-react";
import type { IconProps } from ".";
import CarbonIcon from "./carbon-icon";

export function WarningIcon(props: IconProps) {
  return (
    <CarbonIcon
      icon={Warning}
      size={32}
      data-carbon-icon="warning"
      {...props}
    />
  );
}
