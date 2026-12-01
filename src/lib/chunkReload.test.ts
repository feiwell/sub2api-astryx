import { afterEach, expect, it, vi } from 'vitest'
import { handleChunkLoadError } from './chunkReload'

afterEach(() => vi.useRealTimers())

function failedChunk() {
  return new Event('vite:preloadError', { cancelable: true })
}

it('reloads once when a lazy chunk is gone, then lets the next failure through', () => {
  vi.useFakeTimers()
  const reload = vi.fn()

  const first = failedChunk()
  handleChunkLoadError(first, sessionStorage, reload)
  expect(first.defaultPrevented).toBe(true)
  expect(reload).toHaveBeenCalledTimes(1)

  // Still failing right after the reload: the build itself is broken, so do not loop.
  vi.advanceTimersByTime(5_000)
  const second = failedChunk()
  handleChunkLoadError(second, sessionStorage, reload)
  expect(second.defaultPrevented).toBe(false)
  expect(reload).toHaveBeenCalledTimes(1)

  // A later deploy gets its own reload.
  vi.advanceTimersByTime(60_000)
  handleChunkLoadError(failedChunk(), sessionStorage, reload)
  expect(reload).toHaveBeenCalledTimes(2)
})

it('does nothing when session storage is unavailable', () => {
  const reload = vi.fn()
  const storage = { getItem: () => { throw new Error('denied') } } as unknown as Storage
  const event = failedChunk()
  handleChunkLoadError(event, storage, reload)
  expect(reload).not.toHaveBeenCalled()
  expect(event.defaultPrevented).toBe(false)
})
