import type { ImageResponse } from "next/og";

import { mascotIcon } from "@/lib/mascot-icon";

export const size = { width: 256, height: 256 };
export const contentType = "image/png";

export default async function Icon(): Promise<ImageResponse> {
  return mascotIcon(size.width, true);
}
