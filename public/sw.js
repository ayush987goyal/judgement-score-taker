// Judgement Score Taker PWA Service Worker
// Update strategy (safe for frequent Vercel deploys):
// - HTML navigations: Network-First (online users always get the latest deploy; falls back to cache offline).
// - /_next/static/* (content-hashed immutable chunks & self-hosted fonts): Cache-First with bounded pruning.
// - Icons & manifest: Precached + Stale-While-Revalidate.

const CACHE_VERSION = "v1"
const PAGES_CACHE = `judgement-pages-${CACHE_VERSION}`
// Unversioned because /_next/static/* files are content-hashed; keeps open tabs' lazy chunks intact across CACHE_VERSION bumps.
const STATIC_CACHE = "judgement-static"
const ASSETS_CACHE = `judgement-assets-${CACHE_VERSION}`
const ACTIVE_CACHES = new Set([PAGES_CACHE, STATIC_CACHE, ASSETS_CACHE])
const MAX_STATIC_ENTRIES = 80

const PRECACHE_ASSETS = [
  "/manifest.json",
  "/icon.svg",
  "/spade.png",
  "/apple-icon.png",
  "/web-app-manifest-192x192.png",
  "/web-app-manifest-512x512.png",
]

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const assetsCache = await caches.open(ASSETS_CACHE)
      await Promise.all(
        PRECACHE_ASSETS.map(async (assetUrl) => {
          try {
            const res = await fetch(assetUrl, { cache: "no-store" })
            if (res.ok && res.status === 200) {
              await assetsCache.put(assetUrl, res)
            }
          } catch {
            // Keep install resilient if an individual asset fetch fails
          }
        }),
      )

      try {
        const homeRes = await fetch("/", { cache: "no-store" })
        if (homeRes.ok && homeRes.status === 200) {
          const pagesCache = await caches.open(PAGES_CACHE)
          await pagesCache.put("/", homeRes)
        }
      } catch {
        // Ignore if installed while offline
      }

      await self.skipWaiting()
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith("judgement-") && !ACTIVE_CACHES.has(key))
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})

// Allow the active page to warm STATIC_CACHE with the current build's /_next/static/* chunks on first visit.
self.addEventListener("message", (event) => {
  const data = event.data
  if (!data || data.type !== "CACHE_URLS" || !Array.isArray(data.urls)) return

  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE)
      const uniqueUrls = [
        ...new Set(
          data.urls
            .map((rawUrl) => {
              try {
                const parsed = new URL(rawUrl, self.location.origin)
                if (parsed.origin === self.location.origin && parsed.pathname.startsWith("/_next/static/")) {
                  return parsed.href
                }
              } catch {
                // Ignore malformed URLs
              }
              return null
            })
            .filter(Boolean),
        ),
      ]

      await Promise.all(
        uniqueUrls.map(async (url) => {
          try {
            const existing = await cache.match(url)
            if (existing) {
              await cache.delete(url)
              await cache.put(url, existing)
              return
            }
            const res = await fetch(url)
            if (res.ok && res.status === 200) {
              await cache.put(url, res)
            }
          } catch {
            // Best-effort warming; ignore individual failures
          }
        }),
      )

      await trimCache(STATIC_CACHE, MAX_STATIC_ENTRIES)
    })(),
  )
})

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  if (keys.length <= maxEntries) return
  const excess = keys.length - maxEntries
  await Promise.all(keys.slice(0, excess).map((req) => cache.delete(req)))
}

async function handleNavigation(event, request) {
  const cache = await caches.open(PAGES_CACHE)
  const url = new URL(request.url)
  const cacheKey = url.pathname || "/"
  const matchOptions = { ignoreSearch: true, ignoreVary: true }

  const matchCachedPage = async () => {
    const exact = await cache.match(cacheKey, matchOptions)
    if (exact) return exact
    if (cacheKey !== "/") {
      return cache.match("/", matchOptions)
    }
    return undefined
  }

  try {
    const networkResponse = await fetch(request)
    if (networkResponse.ok && networkResponse.status === 200) {
      event.waitUntil(cache.put(cacheKey, networkResponse.clone()).catch(() => {}))
      return networkResponse
    }
    if (networkResponse.type === "opaqueredirect" || networkResponse.status < 500) {
      return networkResponse
    }
    const fallback = await matchCachedPage()
    if (fallback) return fallback
    return networkResponse
  } catch {
    return (await matchCachedPage()) || Response.error()
  }
}

async function handleImmutableStatic(event, request) {
  const cache = await caches.open(STATIC_CACHE)
  const cached = await cache.match(request)
  if (cached) return cached

  try {
    const networkResponse = await fetch(request)
    if (networkResponse.ok && networkResponse.status === 200) {
      event.waitUntil(
        cache
          .put(request, networkResponse.clone())
          .then(() => trimCache(STATIC_CACHE, MAX_STATIC_ENTRIES))
          .catch(() => {}),
      )
    }
    return networkResponse
  } catch {
    return Response.error()
  }
}

async function handleAsset(event, request) {
  const cache = await caches.open(ASSETS_CACHE)
  const cached = await cache.match(request)

  const networkPromise = fetch(request)
    .then((networkResponse) => {
      if (networkResponse.ok && networkResponse.status === 200) {
        cache.put(request, networkResponse.clone()).catch(() => {})
      }
      return networkResponse
    })
    .catch(() => null)

  if (cached) {
    event.waitUntil(networkPromise)
    return cached
  }

  const networkResponse = await networkPromise
  return networkResponse || Response.error()
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Skip analytics endpoints and service worker script itself
  if (url.pathname.startsWith("/_vercel/") || url.pathname === "/sw.js") return

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event, request))
    return
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(handleImmutableStatic(event, request))
    return
  }

  if (PRECACHE_ASSETS.includes(url.pathname) || /\.(?:png|svg|ico|webp|jpg|jpeg|json)$/i.test(url.pathname)) {
    event.respondWith(handleAsset(event, request))
  }
})
