import type { ImageResponse } from "next/og";

import { mascotIcon } from "@/lib/mascot-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon(): Promise<ImageResponse> {
  return mascotIcon(size.width, false);
}
