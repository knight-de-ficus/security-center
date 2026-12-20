"use client";

import { TextBold } from "@carbon/icons-react";
import type { IconProps } from ".";
import CarbonIcon from "./carbon-icon";

export function TextBoldIcon(props: IconProps) {
  return (
    <CarbonIcon
      icon={TextBold}
      size={16}
      data-carbon-icon="text--bold"
      {...props}
    />
  );
}
