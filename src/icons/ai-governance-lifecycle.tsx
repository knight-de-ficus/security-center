"use client";

import { AiGovernanceLifecycle } from "@carbon/icons-react";
import type { IconProps } from ".";
import CarbonIcon from "./carbon-icon";

export function AiGovernanceLifecycleIcon(props: IconProps) {
  return (
    <CarbonIcon
      icon={AiGovernanceLifecycle}
      size={32}
      data-carbon-icon="ai-governance--lifecycle"
      {...props}
    />
  );
}
