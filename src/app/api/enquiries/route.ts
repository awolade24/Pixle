import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { checkoutRateLimits } from "@/config/checkout";
import { jsonError, jsonSuccess } from "@/server/http";
import { checkoutRateLimiter, getRateLimitIdentity } from "@/server/rate-limit";

export const runtime = "nodejs";

type Enquiry = {
  reference: string;
  kind: "bespoke" | "contact";
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
};

let writeQueue: Promise<void> = Promise.resolve();

function isText(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" && value.trim().length >= min && value.length <= max;
}

async function saveEnquiry(enquiry: Enquiry) {
  const previous = writeQueue;
  let release!: () => void;
  writeQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    const file = path.join(process.cwd(), ".data", "enquiries.json");
    let existing: Enquiry[] = [];
    try {
      existing = JSON.parse(await readFile(file, "utf8")) as Enquiry[];
    } catch (error) {
      if (
        !error ||
        typeof error !== "object" ||
        !("code" in error) ||
        error.code !== "ENOENT"
      ) {
        throw error;
      }
    }
    await mkdir(path.dirname(file), { recursive: true });
    const temporary = `${file}.${randomUUID()}.tmp`;
    await writeFile(temporary, JSON.stringify([...existing, enquiry], null, 2));
    await rename(temporary, file);
  } finally {
    release();
  }
}

export async function POST(request: Request) {
  const limit = checkoutRateLimiter.consume(
    `enquiries:${getRateLimitIdentity(request)}`,
    checkoutRateLimits.enquiry.requests,
    checkoutRateLimits.enquiry.windowMs,
  );
  if (!limit.allowed) {
    return jsonError(
      "Too many notes have been sent. Please wait a moment and try again.",
      429,
      "RATE_LIMITED",
      { "Retry-After": String(limit.retryAfterSeconds) },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError("The note could not be read.", 400, "INVALID_JSON");
  }
  if (
    !body ||
    (body.kind !== "bespoke" && body.kind !== "contact") ||
    !isText(body.name, 2, 100) ||
    typeof body.email !== "string" ||
    body.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) ||
    (body.phone !== undefined && typeof body.phone !== "string") ||
    (typeof body.phone === "string" && body.phone.length > 32) ||
    !isText(body.subject, 2, 120) ||
    !isText(body.message, 10, 4000)
  ) {
    return jsonError("Please check the details in your note.", 400, "INVALID_ENQUIRY");
  }

  const reference = `PC-E-${randomUUID().slice(0, 8).toUpperCase()}`;
  try {
    await saveEnquiry({
      reference,
      kind: body.kind,
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      phone: typeof body.phone === "string" ? body.phone.trim() : "",
      subject: body.subject.trim(),
      message: body.message.trim(),
      createdAt: new Date().toISOString(),
    });
    console.info("[enquiries] Preview enquiry recorded.", { reference });
    return jsonSuccess({ reference }, 201);
  } catch (error) {
    console.error("[enquiries] Could not store preview enquiry.", error);
    return jsonError(
      "Your note could not be stored. Please try again later.",
      500,
      "ENQUIRY_STORAGE_FAILED",
    );
  }
}
