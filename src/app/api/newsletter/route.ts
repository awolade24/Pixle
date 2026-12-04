import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { checkoutRateLimits } from "@/config/checkout";
import { jsonError, jsonSuccess } from "@/server/http";
import { checkoutRateLimiter, getRateLimitIdentity } from "@/server/rate-limit";

export const runtime = "nodejs";

type Subscriber = { email: string; createdAt: string };
let queue: Promise<void> = Promise.resolve();

async function saveSubscriber(email: string) {
  const previous = queue;
  let release!: () => void;
  queue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    const file = path.join(process.cwd(), ".data", "newsletter.json");
    let subscribers: Subscriber[] = [];
    try {
      subscribers = JSON.parse(await readFile(file, "utf8")) as Subscriber[];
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
    if (subscribers.some((subscriber) => subscriber.email === email)) return false;
    await mkdir(path.dirname(file), { recursive: true });
    const temporary = `${file}.${randomUUID()}.tmp`;
    await writeFile(
      temporary,
      JSON.stringify(
        [...subscribers, { email, createdAt: new Date().toISOString() }],
        null,
        2,
      ),
    );
    await rename(temporary, file);
    return true;
  } finally {
    release();
  }
}

export async function POST(request: Request) {
  const limit = checkoutRateLimiter.consume(
    `newsletter:${getRateLimitIdentity(request)}`,
    checkoutRateLimits.newsletter.requests,
    checkoutRateLimits.newsletter.windowMs,
  );
  if (!limit.allowed) {
    return jsonError(
      "Too many sign-up attempts. Please wait a moment and try again.",
      429,
      "RATE_LIMITED",
      { "Retry-After": String(limit.retryAfterSeconds) },
    );
  }

  let email: unknown;
  try {
    email = (await request.json())?.email;
  } catch {
    return jsonError("The address could not be read.", 400, "INVALID_JSON");
  }
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return jsonError("Enter a valid email address.", 400, "INVALID_EMAIL");
  }
  try {
    await saveSubscriber(email.trim().toLowerCase());
    return jsonSuccess(
      { message: "Your address is recorded for this preview." },
      201,
    );
  } catch (error) {
    console.error("[newsletter] Could not store preview subscription.", error);
    return jsonError(
      "Your address could not be saved. Please try again later.",
      500,
      "NEWSLETTER_STORAGE_FAILED",
    );
  }
}
