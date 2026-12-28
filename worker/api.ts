import siteContactWorker from "./site-contact.ts";
import templateWorker from "./contact.ts";
import type { ContactEnv } from "./env.ts";
import { jsonResponse } from "./http.ts";
import siteFormsWorker, { FORMS_ROUTE_PREFIX } from "./site-forms.ts";
import type { StartEnv } from "./site-start-env.ts";
import siteStartWorker, { START_ROUTE_PREFIX } from "./site-start.ts";

/** The template's lead-source route. This site does not set the source cookie (Grant's decision, docs/STATUS.md). */
export const VISIT_PATH = "/api/visit";

/** The Worker that answers a /api path on this site. */
export type ApiRoute = "site-contact" | "site-forms" | "site-start" | "not-found" | "template";

/**
 * Who answers each /api path. This site keeps its own contact form handler (worker/site-contact.ts: the Pipeline app
 * first, the Sheet as the fallback, the B7b automatic reply) and its own forms route (worker/site-forms.ts, the same
 * chain). /api/start/* is the client questionnaire (worker/site-start.ts). /api/visit is a 404: the template's lead-source capture is off here. Every other /api path goes to the
 * template's Worker (worker/contact.ts, `createWorker`), whose routes this site keeps off: payments, booking and the
 * try-it demo ask each answer 404 until their settings are on, and an unknown path is a 404.
 */
export function apiRoute(pathname: string): ApiRoute {
  if (pathname === "/api/contact") return "site-contact";
  if (pathname.startsWith(FORMS_ROUTE_PREFIX)) return "site-forms";
  if (pathname.startsWith(START_ROUTE_PREFIX)) return "site-start";
  if (pathname === VISIT_PATH) return "not-found";
  return "template";
}

/**
 * Every /api/* request. Kept out of worker/index.ts (which imports the OAuth library and cannot load in Node) so a test
 * can cover the dispatch.
 */
export function handleApi(request: Request, env: ContactEnv, ctx?: ExecutionContext): Promise<Response> {
  const route = apiRoute(new URL(request.url).pathname);
  if (route === "site-contact") return siteContactWorker.fetch(request, env, ctx);
  if (route === "site-forms") return siteFormsWorker.fetch(request, env, ctx);
  if (route === "site-start") return siteStartWorker.fetch(request, env as StartEnv, ctx);
  // The same answer and headers as the template's Worker gives a route that is off.
  if (route === "not-found") return Promise.resolve(jsonResponse(404, { error: "not_found" }, { "content-security-policy": "default-src 'none'; frame-ancestors 'none'" }));
  return templateWorker.fetch(request, env, ctx);
}
