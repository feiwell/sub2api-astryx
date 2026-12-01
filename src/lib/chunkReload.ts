const CHUNK_RELOAD_KEY = 'astryx_chunk_reload_at'

/**
 * A tab opened before a deploy can ask for a lazy chunk the new build no longer has. Reload once
 * to pick up the new build; a second failure within a minute is left to the route's error
 * handling, so a broken deploy cannot put the tab in a reload loop.
 */
export function handleChunkLoadError(event: Event, storage: Storage = sessionStorage, reload = () => location.reload()) {
  let last = 0
  try {
    last = Number(storage.getItem(CHUNK_RELOAD_KEY)) || 0
  } catch {
    return
  }
  if (Date.now() - last < 60_000) return
  try {
    storage.setItem(CHUNK_RELOAD_KEY, String(Date.now()))
  } catch {
    return
  }
  event.preventDefault()
  reload()
}
