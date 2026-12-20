"use client";

import { ListBulleted } from "@carbon/icons-react";
import type { IconProps } from ".";
import CarbonIcon from "./carbon-icon";

export function ListBulletedIcon(props: IconProps) {
  return (
    <CarbonIcon
      icon={ListBulleted}
      size={16}
      data-carbon-icon="list--bulleted"
      {...props}
    />
  );
}
