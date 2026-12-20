"use client";

import { Attachment } from "@carbon/icons-react";
import type { IconProps } from ".";
import CarbonIcon from "./carbon-icon";

export function AttachmentIcon(props: IconProps) {
  return (
    <CarbonIcon
      icon={Attachment}
      size={16}
      data-carbon-icon="attachment"
      {...props}
    />
  );
}
