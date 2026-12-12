declare module "*vendor/kotoba-client-runtime.js" {
  export function clientEndpointAllowsRequest(
    endpoint: { origin: string; routes: Array<{ method: string; path: string; "query-params": string[] }> },
    url: string,
    method: string,
  ): boolean;
  export function clientRuntimeProblems(
    descriptor: unknown,
    capabilities: string[],
    appOrigins: string[],
  ): unknown[];
  export function clientRuntimeConnectSrc(
    descriptor: unknown,
    capabilities: string[],
    extra: string[],
    appOrigins: string[],
  ): string;
}

declare module "*src/spa.js" {
  export const INDEX: string;
  export function normalizePage(pathname: string, pages: Set<string>): string | null;
  export function routeFromHref(href: string, base: string, pages: Set<string>): { page: string; anchor: string } | null;
  export function routeFromHash(hash: string, pages: Set<string>): { page: string; anchor: string };
  export function hashFor(route: { page: string; anchor: string }): string;
  export function scrollTargetFor(
    state: { scroll?: unknown } | null,
    anchor: string,
  ): { kind: "restore"; y: number } | { kind: "anchor"; anchor: string } | { kind: "top" };
  export function idKey(page: string): string;
}
