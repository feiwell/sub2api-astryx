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

it('keeps admin strings out of the base catalog until the namespace loads', async () => {
  vi.resetModules()
  const { loadLocaleMessages, loadNamespace, isNamespaceLoaded, setLocale, t, te } = await import('./core')
  await loadLocaleMessages('en')
  // User pages read these admin sections, so they ship with the base catalog.
  expect(te('admin.usage.billingType')).toBe(true)
  expect(te('admin.dashboard.title')).toBe(true)
  expect(te('admin.settings.title')).toBe(false)
  expect(isNamespaceLoaded('admin')).toBe(false)

  await loadNamespace('admin')
  expect(isNamespaceLoaded('admin')).toBe(true)
  expect(t('admin.settings.title')).not.toBe('admin.settings.title')
  // The app's own overrides still win over the namespace.
  expect(te('astryx.adminPanel')).toBe(true)

  // A locale loaded later brings the namespace along.
  await setLocale('zh')
  expect(isNamespaceLoaded('admin')).toBe(true)
  expect(t('admin.settings.title')).not.toBe('admin.settings.title')
})

it('fetches the fallback catalog only once a key is missing', async () => {
  vi.resetModules()
  localStorage.setItem('sub2api_locale', 'zh')
  const core = await import('./core')
  localStorage.removeItem('sub2api_locale')
  const listener = vi.fn()
  const unsubscribe = core.subscribe(listener)
  try {
    await core.initI18n()
    expect(core.getLocale()).toBe('zh')
    listener.mockClear()
    expect(core.t('no.such.key')).toBe('no.such.key')
    // The miss started loading en; it notifies once it lands.
    await vi.waitFor(() => expect(listener).toHaveBeenCalled())
  } finally {
    unsubscribe()
  }
})
