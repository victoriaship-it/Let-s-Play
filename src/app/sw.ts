/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import { Serwist, type PrecacheEntry, type SerwistGlobalConfig } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;

const everything = (self.__SW_MANIFEST ?? []).map((entry) =>
  typeof entry === "string" ? { url: entry, revision: null } : entry,
);
/**
 * The voices and photos are nine tenths of the site. Nothing works offline until the first list is
 * saved completely, so they are left out of it and come afterwards, one by one.
 */
const isExtra = (path: string) => /^\/(voice|products)\//.test(path);
const extras = everything
  .filter(({ url }) => isExtra(url))
  // The photos first: a game needs them more than it needs the voices.
  .sort((a, b) => a.url.localeCompare(b.url));

const EXTRAS = "extras";
const keyOf = ({ url, revision }: PrecacheEntry) =>
  new URL(`${url}?v=${revision}`, self.location.origin).href;

async function countExtras() {
  const saved = new Set((await (await caches.open(EXTRAS)).keys()).map(({ url }) => url));
  return extras.filter((extra) => saved.has(keyOf(extra))).length;
}

/** Tells every open page how far it is, for the line on the Games page. */
async function report() {
  const saved = await countExtras();
  const pages = await self.clients.matchAll({ includeUncontrolled: true });
  for (const page of pages) page.postMessage({ type: "saved", saved, all: extras.length });
}

let saving: Promise<void> | undefined;
/** Carries on from where it stopped. Each page that opens asks for it again. */
const saveExtras = () =>
  (saving ??= (async () => {
    const cache = await caches.open(EXTRAS);
    for (const extra of extras) {
      const key = keyOf(extra);
      if (await cache.match(key)) continue;
      try {
        // Phones that saved the site before this change already have the file in the first list.
        const old = await caches.match(`${extra.url}?__WB_REVISION__=${extra.revision}`);
        const file = old ?? (await fetch(extra.url, { cache: "no-cache" }));
        if (!file.ok) continue;
        await cache.put(key, file);
      } catch {
        break; // No internet. The next page that opens tries again.
      }
      await report();
    }
    const wanted = new Set(extras.map(keyOf));
    if ((await countExtras()) === extras.length)
      for (const { url } of await cache.keys()) if (!wanted.has(url)) await cache.delete(url);
  })().finally(() => {
    saving = undefined;
  }));

/** How long a tap may wait for the network before the saved page opens instead. */
const PATIENCE_MS = 2500;
const TRY_AGAIN_MS = 30_000;
let failedAt = -Infinity;

const serwist = new Serwist({
  precacheEntries: everything.filter(({ url }) => !isExtra(url)),
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: false,
  runtimeCaching: [
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && isExtra(url.pathname),
      handler: async ({ request, url }) => {
        const cache = await caches.open(EXTRAS);
        const extra = extras.find((one) => one.url === url.pathname);
        return (
          (extra && (await cache.match(keyOf(extra)))) ??
          fetch(request).catch(
            // An older copy is better than nothing.
            async () =>
              (await cache.match(url.origin + url.pathname, { ignoreSearch: true })) ??
              Response.error(),
          )
        );
      },
    },
    {
      // Moving between pages. With a signal but no data this used to wait for ever. When it fails,
      // Next opens the page in full, and that one is saved.
      matcher: ({ request, sameOrigin }) => sameOrigin && request.headers.get("RSC") === "1",
      handler: async ({ request }) => {
        if (Date.now() - failedAt < TRY_AGAIN_MS) return Response.error();
        try {
          return await fetch(request, { signal: AbortSignal.timeout(PATIENCE_MS) });
        } catch (error) {
          // Only for a signal without data. With no network at all, trying costs no time.
          if (error instanceof DOMException && error.name === "TimeoutError") failedAt = Date.now();
          return Response.error();
        }
      },
    },
    ...defaultCache,
  ],
  fallbacks: {
    entries: [{ url: "/~offline", matcher: ({ request }) => request.destination === "document" }],
  },
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "save") event.waitUntil(report().then(saveExtras));
});
// Before the old list is cleared away.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(EXTRAS);
      for (const extra of extras) {
        const old = await caches.match(`${extra.url}?__WB_REVISION__=${extra.revision}`);
        if (old) await cache.put(keyOf(extra), old);
      }
    })().catch(() => {}),
  );
});

serwist.addEventListeners();
