import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import type { PlatformQuotaItem } from '@/api/admin/users'
import type { AdminUser } from '@/types'
import { loadNamespace, setLocale, t } from '~/i18n'
import { UserPlatformQuotaDialog, normalizePlatformQuotas, buildPlatformQuotaPayload } from './UserPlatformQuotaDialog'

const api = vi.hoisted(() => ({ get: vi.fn(), update: vi.fn() }))
vi.mock('@/api/admin', () => ({ adminAPI: { users: { getPlatformQuotas: api.get, updatePlatformQuotas: api.update } } }))
const future = { platform: 'future_provider', daily_limit_usd: 0, weekly_limit_usd: 10, monthly_limit_usd: null, daily_usage_usd: 0, weekly_usage_usd: 1, monthly_usage_usd: 2 } as unknown as PlatformQuotaItem

beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))
beforeEach(() => {
  api.get.mockReset().mockResolvedValue({ platform_quotas: [future] })
  api.update.mockReset().mockResolvedValue({})
})

describe('platform quota normalization', () => {
  it('retains unknown platforms and zero limits and fills missing known platforms', () => {
    const rows = normalizePlatformQuotas([future])
    expect(rows.find(row => row.platform === 'future_provider')).toEqual({ __id: 'future_provider', ...future })
    expect(rows.find(row => row.platform === 'openai')).toMatchObject({ daily_limit_usd: null, weekly_limit_usd: null, monthly_limit_usd: null })
    expect(buildPlatformQuotaPayload(rows)).toContainEqual({ platform: 'future_provider', daily_limit_usd: 0, weekly_limit_usd: 10, monthly_limit_usd: null })
  })

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])('rejects invalid limit %s before a replacement payload can be sent', value => {
    const rows = normalizePlatformQuotas([future])
    rows[0].daily_limit_usd = value
    expect(() => buildPlatformQuotaPayload(rows)).toThrow()
  })
})

it('edits a known platform without losing future platform quotas and preserves zero separately from empty', async () => {
  const user = userEvent.setup()
  render(<Theme theme={neutralTheme} mode="light"><LayerProvider>
    <UserPlatformQuotaDialog isOpen user={{ id: 3, email: 'user@test.com' } as AdminUser} onClose={vi.fn()} onSaved={vi.fn()} />
  </LayerProvider></Theme>)
  const row = await screen.findByRole('row', { name: /openai/ })
  await user.click(within(row).getByRole('button', { name: t('common.edit') }))
  const daily = screen.getByRole('spinbutton', { name: t('admin.users.dailyLimit') })
  await user.type(daily, '0')
  await user.tab()
  await user.click(screen.getByRole('button', { name: t('common.save') }))
  await waitFor(() => expect(api.update).toHaveBeenCalled())
  expect(api.update.mock.calls[0][1]).toContainEqual({ platform: 'future_provider', daily_limit_usd: 0, weekly_limit_usd: 10, monthly_limit_usd: null })
  expect(api.update.mock.calls[0][1]).toContainEqual({ platform: 'openai', daily_limit_usd: 0, weekly_limit_usd: null, monthly_limit_usd: null })
})
