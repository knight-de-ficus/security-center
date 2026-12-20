"use client";

import { ArrowUpRight } from "@carbon/icons-react";
import type { IconProps } from ".";
import CarbonIcon from "./carbon-icon";

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <CarbonIcon
      icon={ArrowUpRight}
      size={32}
      data-carbon-icon="arrow--up-right"
      {...props}
    />
  );
}
