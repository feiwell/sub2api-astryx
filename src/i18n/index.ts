import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import {
  getLocale, getVersion, isNamespaceLoaded, loadNamespace, setLocale, subscribe, t, te, tm,
  type LocaleCode, type Namespace,
} from './core'

export * from './core'

/**
 * React binding for the i18n runtime. Components re-render when the locale
 * (or a lazily loaded catalog) changes.
 */
export function useI18n() {
  useSyncExternalStore(subscribe, getVersion, getVersion)
  const locale = getLocale()
  const change = useCallback((next: LocaleCode) => setLocale(next), [])
  return { t, te, tm, locale, setLocale: change }
}

/**
 * Loads a catalog namespace and reports whether it can be used. Pass null to skip.
 * A failed load also counts as ready, so the page shows keys instead of nothing.
 */
export function useI18nNamespace(ns: Namespace | null): boolean {
  useSyncExternalStore(subscribe, getVersion, getVersion)
  const loaded = ns === null || isNamespaceLoaded(ns)
  const [failed, setFailed] = useState<Namespace | null>(null)
  useEffect(() => {
    if (ns === null || loaded) return
    let active = true
    loadNamespace(ns).catch(() => { if (active) setFailed(ns) })
    return () => { active = false }
  }, [ns, loaded])
  return loaded || failed === ns
}
