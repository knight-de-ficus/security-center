"use client";

import { ArrowDownRight } from "@carbon/icons-react";
import type { IconProps } from ".";
import CarbonIcon from "./carbon-icon";

export function ArrowDownRightIcon(props: IconProps) {
  return (
    <CarbonIcon
      icon={ArrowDownRight}
      size={32}
      data-carbon-icon="arrow--down-right"
      {...props}
    />
  );
}
