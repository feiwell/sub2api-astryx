import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import { loadNamespace, setLocale, t } from '~/i18n'
import { AdminUsersPage } from './AdminUsersPage'

const api = vi.hoisted(() => ({ list: vi.fn(), usage: vi.fn() }))
vi.mock('@/api/admin', () => ({ adminAPI: {
  users: { list: api.list },
  dashboard: { getBatchUsersUsage: api.usage },
  groups: { getAll: vi.fn().mockResolvedValue([]) },
  userAttributes: { listEnabledDefinitions: vi.fn().mockResolvedValue([]) },
} }))

function renderUsers() {
  return render(<Theme theme={neutralTheme} mode="light"><LayerProvider><AdminUsersPage /></LayerProvider></Theme>)
}

beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))
beforeEach(() => {
  localStorage.clear()
  api.list.mockReset()
  api.usage.mockReset().mockResolvedValue({ stats: {} })
  api.list.mockImplementation(async (page: number) => ({ total: 60, items: [
    { id: page * 10 + 2, email: `z${page}@test.com`, role: 'user', status: 'active', balance: 0, created_at: '' },
    { id: page * 10 + 1, email: `a${page}@test.com`, role: 'user', status: 'active', balance: 0, created_at: '' },
  ] }))
})

it('sorts all matching users on the server, resets pagination, and keeps API ordering', async () => {
  const user = userEvent.setup()
  renderUsers()
  await screen.findByRole('row', { name: /z1@test.com/ })
  await user.click(screen.getByRole('button', { name: /next page/i }))
  await screen.findByRole('row', { name: /z2@test.com/ })
  const header = screen.getAllByRole('columnheader').find(cell => within(cell).queryByText(t('admin.users.columns.usageOpenAI')))
  expect(header).toBeDefined()
  await user.click(within(header!).getByRole('button', { name: t('admin.users.today') }))
  await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(1, 20, expect.objectContaining({ sort_by: 'usage_openai_today', sort_order: 'desc' })))
  await screen.findByRole('row', { name: /z1@test.com/ })
  const emails = screen.getAllByRole('row').map(row => row.textContent).filter(text => text?.includes('@test.com'))
  expect(emails[0]).toContain('z1@test.com')
  expect(emails[1]).toContain('a1@test.com')
  await user.click(within(header!).getByRole('button', { name: `${t('admin.users.today')} ↓` }))
  await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(1, 20, expect.objectContaining({ sort_by: 'usage_openai_today', sort_order: 'asc' })))
  await user.click(within(header!).getByRole('button', { name: `${t('admin.users.today')} ↑` }))
  await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(1, 20, expect.objectContaining({ sort_by: 'id', sort_order: 'desc' })))
})

it.each([
  ['usage', 'usage'], ['usageAnthropic', 'usage_anthropic'], ['usageOpenAI', 'usage_openai'],
  ['usageGemini', 'usage_gemini'], ['usageAntigravity', 'usage_antigravity'],
])('sends the total usage sort for %s', async (label, key) => {
  const user = userEvent.setup()
  renderUsers()
  await screen.findByRole('row', { name: /z1@test.com/ })
  const header = screen.getAllByRole('columnheader').find(cell => within(cell).queryByText(t(`admin.users.columns.${label}`)))!
  await user.click(within(header).getByRole('button', { name: t('admin.users.total') }))
  await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(1, 20, expect.objectContaining({ sort_by: `${key}_total`, sort_order: 'desc' })))
})

it('ignores an older usage-sort response after switching to a newer sort', async () => {
  let resolveOlder!: (value: unknown) => void
  api.list.mockImplementation(async (_page, _size, filters) => {
    if (filters.sort_by === 'usage_today') return new Promise(resolve => { resolveOlder = resolve })
    return { total: 1, items: [{ id: 1, email: 'current@test.com', role: 'user', status: 'active', balance: 0, created_at: '' }] }
  })
  const user = userEvent.setup()
  renderUsers()
  await screen.findByRole('row', { name: /current@test.com/ })
  const header = screen.getAllByRole('columnheader').find(cell => within(cell).queryByText(t('admin.users.columns.usage')))!
  await user.click(within(header).getByRole('button', { name: t('admin.users.today') }))
  await waitFor(() => expect(resolveOlder).toBeDefined())
  await user.click(within(header).getByRole('button', { name: t('admin.users.total') }))
  await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(1, 20, expect.objectContaining({ sort_by: 'usage_total' })))
  await act(async () => { resolveOlder({ total: 1, items: [{ id: 2, email: 'stale@test.com', role: 'user', status: 'active', balance: 0, created_at: '' }] }) })
  expect(screen.queryByRole('row', { name: /stale@test.com/ })).toBeNull()
  expect(screen.getByRole('row', { name: /current@test.com/ })).toBeVisible()
})
