import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const fallbackPaths = new Map<string, string>();
let warnedAboutFallback = false;

function isFilesystemUnavailable(error: unknown) {
  return (
    !!error &&
    typeof error === "object" &&
    "code" in error &&
    ["EACCES", "EPERM", "EROFS", "ENOTDIR", "EEXIST"].includes(
      String(error.code),
    )
  );
}

function fallbackPathFor(file: string) {
  let fallback = fallbackPaths.get(file);
  if (!fallback) {
    fallback = path.join(
      tmpdir(),
      `pixzle-couture-${process.pid}-${randomUUID()}`,
      path.basename(file),
    );
    fallbackPaths.set(file, fallback);
  }
  if (!warnedAboutFallback) {
    warnedAboutFallback = true;
    console.warn(
      "[storage] Project storage is not writable; using temporary local storage. Data may not persist between instances.",
    );
  }
  return fallback;
}

export async function readLocalJson<T>(file: string): Promise<T | undefined> {
  const activeFile = fallbackPaths.get(file) ?? file;
  try {
    return JSON.parse(await readFile(activeFile, "utf8")) as T;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return undefined;
    }
    if (activeFile === file && isFilesystemUnavailable(error)) {
      try {
        return JSON.parse(await readFile(fallbackPathFor(file), "utf8")) as T;
      } catch (fallbackError) {
        if (
          fallbackError &&
          typeof fallbackError === "object" &&
          "code" in fallbackError &&
          fallbackError.code === "ENOENT"
        ) {
          return undefined;
        }
        throw fallbackError;
      }
    }
    throw error;
  }
}

async function writeAtomic(file: string, content: string) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${randomUUID()}.tmp`;
  await writeFile(temporary, content, "utf8");
  await rename(temporary, file);
}

export async function writeLocalJson(file: string, content: string) {
  const activeFile = fallbackPaths.get(file) ?? file;
  try {
    await writeAtomic(activeFile, content);
  } catch (error) {
    if (activeFile !== file || !isFilesystemUnavailable(error)) throw error;
    await writeAtomic(fallbackPathFor(file), content);
  }
}

export function getLocalJsonFallbackPath(file: string) {
  return fallbackPaths.get(file);
}
