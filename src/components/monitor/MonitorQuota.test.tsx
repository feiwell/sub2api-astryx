import { render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import type { MonitorQuotaSnapshot } from '@/api/admin/channelMonitor'
import { MonitorQuota } from './MonitorQuota'

vi.mock('~/i18n', () => ({ useI18n: () => ({ t: (key: string) => key, te: () => true }) }))

it('renders a normalized Ollama monthly credit pool and USD balance', () => {
  const snapshot: MonitorQuotaSnapshot = {
    source: 'ollama_cloud', success: true, fetched_at: '2026-12-12T06:00:00Z', plan_level: 'ollama_credits',
    tiers: [{ window: '30d', used_percent: 75, used: 45, limit: 60 }],
    balance: 15, currency: 'USD',
  }
  const view = render(<Theme theme={neutralTheme} mode="light"><MonitorQuota snapshot={snapshot} /></Theme>)
  expect(within(view.container).getByRole('progressbar', { name: 'monitorCommon.quota.windows.30d' }))
    .toHaveAttribute('aria-valuenow', '75')
  expect(screen.getByText('15.00 USD')).toBeVisible()
  expect(screen.queryByRole('progressbar', { name: 'monitorCommon.quota.windows.5h' })).toBeNull()
})

it('shows a failed Ollama quota response and its reason', () => {
  const snapshot: MonitorQuotaSnapshot = {
    source: 'ollama_cloud', success: false, fetched_at: '', error: 'Ollama session expired',
  }
  render(<Theme theme={neutralTheme} mode="light"><MonitorQuota snapshot={snapshot} /></Theme>)
  expect(screen.getByText('monitorCommon.quota.unavailable')).toBeVisible()
  expect(screen.getByText('Ollama session expired')).toBeVisible()
  expect(screen.queryByRole('progressbar')).toBeNull()
})
