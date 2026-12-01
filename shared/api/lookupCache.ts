/**
 * Short-lived cache for the admin "all groups" / "all proxies" lookups. A page
 * and the dialogs it opens each ask for the same list; within TTL_MS they share
 * one request. Any write under the same path drops the cached lists (client.ts).
 */
const TTL_MS = 30_000

const entries = new Map<string, { at: number; value: Promise<unknown[]> }>()

/** `key` is the request path plus its query, e.g. `/admin/groups/all?platform=openai`. */
export function cachedList<T>(key: string, load: () => Promise<T[]>): Promise<T[]> {
  const hit = entries.get(key)
  let value: Promise<unknown[]>
  if (hit && Date.now() - hit.at < TTL_MS) {
    value = hit.value
  } else {
    value = load()
    entries.set(key, { at: Date.now(), value })
    // A failure is not cached: the next caller asks again.
    value.catch(() => { if (entries.get(key)?.value === value) entries.delete(key) })
  }
  // Callers may sort or splice what they get; keep the cached list intact.
  return value.then((list) => [...list] as T[])
}

/** Drops cached lists whose path starts with the written path's resource, e.g. `/admin/groups`. */
export function invalidateCachedLists(url: string) {
  const resource = /^\/admin\/[^/?]+/.exec(url)?.[0]
  if (!resource) return
  for (const key of entries.keys()) {
    if (key.startsWith(resource)) entries.delete(key)
  }
}

export function clearCachedLists() {
  entries.clear()
}
