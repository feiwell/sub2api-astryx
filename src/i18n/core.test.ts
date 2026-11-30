import { expect, it, vi } from 'vitest'

it('shares an in-flight catalog between warm-up and bootstrap and notifies only once', async () => {
  vi.resetModules()
  const { loadLocaleMessages, subscribe } = await import('./core')
  const listener = vi.fn()
  const unsubscribe = subscribe(listener)
  try {
    const warm = loadLocaleMessages('zh')
    expect(loadLocaleMessages('zh')).toBe(warm)
    await warm
    await loadLocaleMessages('zh')
    expect(listener).toHaveBeenCalledTimes(1)
  } finally {
    unsubscribe()
  }
})
