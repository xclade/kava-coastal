import { NextRequest, NextResponse } from "next/server";
import { isXcladeConfigured, xcladeGraphQL } from "@/lib/xclade/client";

/**
 * Local Next.js BFF proxy for browser-initiated Xclade Storefront GraphQL calls
 * (Cart mutations, Promo codes, Shipping options, Checkout, Customer Auth, Reviews).
 *
 * Benefits:
 * - Zero CORS configuration needed on your Xclade store backend
 * - Server-only `XCLADE_PUBLISHABLE_KEY` never leaks to browser bundles
 * - Cleanly reports `{ mode: "demo" }` when `XCLADE_STORE_URL` is not configured
 */
export async function POST(request: NextRequest) {
  if (!isXcladeConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        mode: "demo",
        status: 200,
        data: null,
        error: "XCLADE_STORE_URL is not configured; using local Demo Mode.",
      },
      { status: 200 }
    );
  }

  let body: { query?: string; variables?: Record<string, unknown> } = {};
  try {
    body = (await request.json()) as {
      query?: string;
      variables?: Record<string, unknown>;
    };
  } catch {
    return NextResponse.json(
      { ok: false, mode: "live", status: 400, data: null, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  if (!body.query || typeof body.query !== "string") {
    return NextResponse.json(
      { ok: false, mode: "live", status: 400, data: null, error: "Missing GraphQL query" },
      { status: 400 }
    );
  }

  const authHeader = request.headers.get("authorization") || "";
  const customerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : undefined;

  const result = await xcladeGraphQL(body.query, body.variables, {
    customerToken,
    revalidate: false,
  });

  return NextResponse.json(
    { ...result, mode: "live" },
    { status: result.ok ? 200 : result.status || 400 }
  );
}
