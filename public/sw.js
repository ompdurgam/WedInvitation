/*
  Service worker for the installed app.
  It only steps in when a page can't load: pages always come from the network (so studio
  and account pages are never cached), and a small self-contained offline page is shown
  instead of the browser's error when the phone has no connection.
  Bump CACHE when the offline page or icon changes.
*/
const CACHE = "wedinvitation-offline-v1";
const ICON = "/android-chrome-192x192.png";

const OFFLINE_HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#fffbf9"><title>You're offline · WedInvitation</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:2rem 1.5rem;box-sizing:border-box;
    background:#fffbf9;color:#241a1c;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center}
  main{max-width:22rem}
  img{border-radius:18px;box-shadow:0 10px 24px -14px rgba(0,0,0,.45)}
  h1{font-family:Georgia,"Times New Roman",serif;font-weight:500;font-size:2rem;margin:1.25rem 0 .5rem}
  p{margin:0;color:#6f6264;line-height:1.5}
  a{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:1.5rem;padding:0 1.75rem;
    border-radius:999px;background:#7a1f35;color:#fff;font-weight:600;letter-spacing:.06em;text-decoration:none}
</style></head><body><main>
  <img src="${ICON}" alt="" width="72" height="72">
  <h1>You're offline</h1>
  <p>WedInvitation needs a connection for this page. Check your Wi-Fi or mobile data and try again.</p>
  <a href="">Try again</a>
</main></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(ICON)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } })),
    );
  } else if (new URL(req.url).pathname === ICON) {
    // the icon on the offline page
    event.respondWith(fetch(req).catch(() => caches.match(ICON).then((r) => r || Response.error())));
  }
});
