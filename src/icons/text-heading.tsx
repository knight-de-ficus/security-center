"use client";

import { TextScale } from "@carbon/icons-react";
import type { IconProps } from ".";
import CarbonIcon from "./carbon-icon";

export function TextHeadingIcon(props: IconProps) {
  return (
    <CarbonIcon
      icon={TextScale}
      size={16}
      data-carbon-icon="text--scale"
      {...props}
    />
  );
}
