import { NextRequest, NextResponse } from "next/server";

async function constantTimeEqual(left: string, right: string) {
  const encoder = new TextEncoder();
  const [leftDigest, rightDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right)),
  ]);
  const leftBytes = new Uint8Array(leftDigest);
  const rightBytes = new Uint8Array(rightDigest);
  let difference = encoder.encode(left).length ^ encoder.encode(right).length;
  for (let index = 0; index < leftBytes.length; index += 1) {
    difference |= leftBytes[index] ^ rightBytes[index];
  }
  return difference === 0;
}

export async function middleware(request: NextRequest) {
  const password = process.env.DEMO_PASSWORD;
  if (!password) return NextResponse.next();

  const authorization = request.headers.get("authorization") ?? "";
  const matched = authorization.match(/^Basic\s+([A-Za-z0-9+/=]+)$/i)?.[1];
  const encoded = matched && matched.length <= 8192 ? matched : undefined;
  let suppliedPassword = "";
  if (encoded) {
    try {
      const binary = atob(encoded);
      const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
      const credentials = new TextDecoder().decode(bytes);
      const separator = credentials.indexOf(":");
      if (separator >= 0) suppliedPassword = credentials.slice(separator + 1);
    } catch {
      suppliedPassword = "";
    }
  }
  if (encoded && (await constantTimeEqual(suppliedPassword, password))) {
    return NextResponse.next();
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "Cache-Control": "no-store",
      "WWW-Authenticate": 'Basic realm="Pixzle Couture Demo", charset="UTF-8"',
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
