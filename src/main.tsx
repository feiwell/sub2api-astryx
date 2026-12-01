import { createRoot } from 'react-dom/client'
import { initI18n, loadNamespace } from '~/i18n'
import { useAppStore } from '~/stores/app'
import { selectIsAdmin, useAuthStore } from '~/stores/auth'
import { fromAppPath } from '@/utils/appPath'
import { loadHomePage } from '~/router/loadHomePage'
import { App } from '~/App'
import { handleChunkLoadError } from '~/lib/chunkReload'
import './styles.css'

async function bootstrap() {
  const app = useAppStore.getState()
  document.documentElement.classList.toggle('dark', app.colorMode === 'dark')
  if (!app.initFromInjectedConfig()) {
    void app.fetchPublicSettings()
  }
  const siteName = useAppStore.getState().siteName
  if (siteName && siteName !== 'Sub2API') document.title = `${siteName} - AI API Gateway`
  useAuthStore.getState().checkAuth()
  // A signed-in admin will want the admin catalog; ask for it now rather than when the page mounts.
  if (selectIsAdmin(useAuthStore.getState())) void loadNamespace('admin').catch(() => {})
  // Fetch the landing route alongside its translations, rather than after the first render.
  const path = fromAppPath(location.pathname)
  if ((path === '/' || /^\/home\/?$/i.test(path)) && !useAppStore.getState().publicSettings?.backend_mode_enabled) {
    void loadHomePage().catch(() => {}) // React.lazy handles failures when the route renders.
  }
  await initI18n()
  createRoot(document.getElementById('root')!).render(<App />)
}

window.addEventListener('vite:preloadError', (event) => handleChunkLoadError(event))
void bootstrap()
