/**
 * Lightweight, zero-dependency Xclade Storefront GraphQL client.
 *
 * - On the server (Server Components & Route Handlers), calls `POST ${XCLADE_STORE_URL}/graphql`
 *   directly with Next.js caching (`revalidate` / `tags`).
 * - In the browser (Cart, Checkout, Account, Reviews), calls our clean local Next.js BFF route
 *   `POST /store-graphql`, avoiding cross-origin CORS issues and keeping server keys private.
 */

export interface GraphQLResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  errors?: Array<{ message: string; extensions?: Record<string, unknown> }>;
}

/**
 * Returns the configured Xclade store backend base URL (no trailing slash),
 * or empty string when running in zero-setup Demo Mode.
 */
export function getXcladeStoreUrl(): string {
  const raw =
    process.env.XCLADE_STORE_URL ||
    process.env.NEXT_PUBLIC_XCLADE_STORE_URL ||
    "";
  return raw.trim().replace(/\/+$/, "").replace(/\/graphql$/i, "");
}

export function isXcladeConfigured(): boolean {
  return Boolean(getXcladeStoreUrl());
}

/**
 * Server-side GraphQL executor for Next.js Server Components & Route Handlers.
 */
export async function xcladeGraphQL<T = Record<string, unknown>>(
  query: string,
  variables?: Record<string, unknown>,
  options?: {
    customerToken?: string;
    locale?: string;
    revalidate?: number | false;
    tags?: string[];
    timeoutMs?: number;
  }
): Promise<GraphQLResult<T>> {
  const baseUrl = getXcladeStoreUrl();
  if (!baseUrl) {
    return {
      ok: false,
      status: 503,
      data: null,
      error: "XCLADE_STORE_URL is not configured (running in Demo Mode).",
    };
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Xclade-Request": "true",
  };

  const publishableKey = (process.env.XCLADE_PUBLISHABLE_KEY || "").trim();
  if (publishableKey) {
    headers["X-Xclade-Publishable-Key"] = publishableKey;
  }

  const locale = (options?.locale || process.env.XCLADE_LOCALE || "").trim();
  if (locale && locale.toLowerCase() !== "en" && locale.toLowerCase() !== "en-us") {
    headers["X-Xclade-Locale"] = locale;
  }

  if (options?.customerToken) {
    headers["Authorization"] = `Bearer ${options.customerToken}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options?.timeoutMs ?? 8000
  );

  try {
    const isMutation = /^\s*mutation\b/i.test(query);
    const fetchInit: RequestInit & {
      next?: { revalidate?: number | false; tags?: string[] };
    } = {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables: variables ?? {} }),
      signal: controller.signal,
    };

    if (isMutation || options?.revalidate === false || options?.customerToken) {
      fetchInit.cache = "no-store";
    } else {
      fetchInit.next = {
        revalidate: options?.revalidate ?? 60,
        ...(options?.tags ? { tags: options.tags } : {}),
      };
    }

    const res = await fetch(`${baseUrl}/graphql`, fetchInit);
    clearTimeout(timeout);

    const parsed = (await res.json().catch(() => null)) as {
      data?: T;
      errors?: Array<{ message: string; extensions?: Record<string, unknown> }>;
      message?: string;
    } | null;

    const gqlErrors = Array.isArray(parsed?.errors) ? parsed.errors : undefined;
    if (!res.ok || (gqlErrors && gqlErrors.length > 0 && !parsed?.data)) {
      return {
        ok: false,
        status: res.status || 400,
        data: parsed?.data ?? null,
        errors: gqlErrors,
        error:
          gqlErrors?.[0]?.message ||
          parsed?.message ||
          `Xclade GraphQL error (HTTP ${res.status})`,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: parsed?.data ?? null,
      errors: gqlErrors,
    };
  } catch (err) {
    clearTimeout(timeout);
    return {
      ok: false,
      status: 502,
      data: null,
      error:
        err instanceof Error
          ? err.message
          : "Unable to reach Xclade Storefront GraphQL endpoint",
    };
  }
}

/**
 * Browser-side GraphQL helper calling our local Next.js BFF proxy (`POST /store-graphql`).
 */
export async function browserGraphQL<T = Record<string, unknown>>(
  query: string,
  variables?: Record<string, unknown>,
  customerToken?: string | null
): Promise<GraphQLResult<T> & { mode?: "live" | "demo" }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (customerToken) {
    headers["Authorization"] = `Bearer ${customerToken}`;
  }

  try {
    const res = await fetch("/store-graphql", {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables: variables ?? {} }),
    });
    const json = (await res.json().catch(() => null)) as
      | (GraphQLResult<T> & { mode?: "live" | "demo" })
      | null;
    if (!json) {
      return { ok: false, status: res.status, data: null, error: "Invalid JSON response" };
    }
    return json;
  } catch (err) {
    return {
      ok: false,
      status: 502,
      data: null,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
