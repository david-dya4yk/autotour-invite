import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export async function mascotIcon(edge: number, round: boolean): Promise<ImageResponse> {
  const data = await readFile(join(process.cwd(), "src/assets/mascot.jpg"));
  const src = `data:image/jpeg;base64,${data.toString("base64")}`;
  return new ImageResponse(
    <img src={src} alt="" width={edge} height={edge} style={{ borderRadius: round ? "50%" : 0 }} />,
    { width: edge, height: edge },
  );
}
