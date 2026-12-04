import { existsSync } from "node:fs";
import path from "node:path";
import { imageCandidates } from "@/config/images";

export function findLocalImage(src: string) {
  return imageCandidates(src).find((candidate) =>
    existsSync(path.join(process.cwd(), "public", candidate.slice(1))),
  );
}
