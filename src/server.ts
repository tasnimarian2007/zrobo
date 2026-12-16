import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m as { default?: ServerEntry }).default ?? (m as unknown as ServerEntry),
    );
  }
  return serverEntryPromise;
}

function brandedErrorResponse(): Response {
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isCatastrophicSsrErrorBody(body: string, responseStatus: number): boolean {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return false;
  }

  if (!payload || Array.isArray(payload) || typeof payload !== "object") {
    return false;
  }

  const fields = payload as Record<string, unknown>;
  const expectedKeys = new Set(["message", "status", "unhandled"]);
  if (!Object.keys(fields).every((key) => expectedKeys.has(key))) {
    return false;
  }

  return (
    fields.unhandled === true &&
    fields.message === "HTTPError" &&
    (fields.status === undefined || fields.status === responseStatus)
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isCatastrophicSsrErrorBody(body, response.status)) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return brandedErrorResponse();
}

const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(key)) {
      headers.set(key, value);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://zrobo.tasnimarian.workers.dev/</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/about</loc><lastmod>2026-12-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/docs</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/path</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/components</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/lab</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/playground</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/zproject</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/roadmap</loc><lastmod>2026-12-15</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/robo-playground</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/z-circuit</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/component-simulation</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/connect</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/tutor</loc><lastmod>2026-12-15</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://zrobo.tasnimarian.workers.dev/auth</loc><lastmod>2026-12-15</lastmod><changefreq>monthly</changefreq><priority>0.5</priority></url>
</urlset>`;

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.protocol === "http:" && url.hostname === "zrobo.tasnimarian.workers.dev") {
        url.protocol = "https:";
        return Response.redirect(url.toString(), 301);
      }
      if (url.pathname === "/sitemap.xml") {
        return withSecurityHeaders(
          new Response(SITEMAP_XML, {
            status: 200,
            headers: {
              "content-type": "application/xml; charset=utf-8",
              "cache-control": "public, max-age=3600",
            },
          }),
        );
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);
      return withSecurityHeaders(normalized);
    } catch (error) {
      console.error(error);
      return withSecurityHeaders(brandedErrorResponse());
    }
  },
};
