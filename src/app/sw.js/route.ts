// Development only: removes a stale service worker left on localhost:3000 by another local
// project (GhostAudio registers /sw.js there and serves cached scripts and styles forever,
// which shows up here as old code and hydration errors). The browser checks /sw.js for updates
// on every page load; this replacement deletes the old caches, unregisters itself and reloads
// open tabs. In production this route is a plain 404, exactly as before.

const KILL_SWITCH = `
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const tabs = await self.clients.matchAll({ type: "window" });
    tabs.forEach((tab) => tab.navigate(tab.url));
  })());
});
`;

export function GET() {
    if (process.env.NODE_ENV !== "development") {
        return new Response("Not found", { status: 404 });
    }
    return new Response(KILL_SWITCH, {
        headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "no-store" },
    });
}
