import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import { loadNamespace, setLocale, t } from '~/i18n'
import { AdminProxiesPage } from './AdminProxiesPage'

const api = vi.hoisted(() => ({ list: vi.fn() }))
vi.mock('@/api/admin', () => ({ adminAPI: { proxies: {
  list: api.list, getAllWithCount: vi.fn().mockResolvedValue([]),
} } }))
beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))
beforeEach(() => api.list.mockReset().mockResolvedValue({ total: 50, items: [] }))
it.each(['relay.example.com', '203.0.113.7'])('sends a trimmed host/IP query %s and resets pagination', async query => {
  const user = userEvent.setup()
  render(<Theme theme={neutralTheme} mode="light"><LayerProvider><AdminProxiesPage /></LayerProvider></Theme>)
  await waitFor(() => expect(api.list).toHaveBeenCalled())
  await user.type(screen.getByPlaceholderText(t('admin.proxies.searchProxies')), `  ${query}  `)
  await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(1, expect.any(Number), expect.objectContaining({ search: query }), expect.any(Object)))
})
