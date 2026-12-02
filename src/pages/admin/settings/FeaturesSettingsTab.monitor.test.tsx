import { beforeAll, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { loadNamespace, setLocale, t } from '~/i18n'
import type { SystemSettings } from '@/api/admin/settings'
import { FeaturesSettingsTab } from './FeaturesSettingsTab'

beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))
it('keeps mode-specific settings when switching modes and saves the visible controls', async () => {
  const user = userEvent.setup(), save = vi.fn().mockResolvedValue(true)
  const tr = (key: string) => t(`admin.settings.features.channelMonitor.${key}`)
  render(<Theme theme={neutralTheme}><LayerProvider><FeaturesSettingsTab saving={false} onSave={save} settings={{
    channel_monitor_enabled: true, channel_monitor_mode: 'v1', channel_monitor_default_interval_seconds: 120,
    channel_monitor_show_quota: false, channel_monitor_hide_throughput: true, channel_monitor_hide_user_ranking: false,
  } as SystemSettings} /></LayerProvider></Theme>)
  expect(screen.getByLabelText(tr('defaultInterval'))).toHaveValue('120')
  expect(screen.queryByRole('checkbox', { name: tr('hideThroughput') })).toBeNull()
  await user.click(screen.getByRole('checkbox', { name: tr('showQuota') }))
  await user.click(screen.getByRole('combobox', { name: new RegExp(tr('mode')) }))
  await user.click(await screen.findByRole('option', { name: tr('modeV2') }))
  expect(screen.queryByLabelText(tr('defaultInterval'))).toBeNull()
  await user.click(screen.getByRole('checkbox', { name: tr('hideUserRanking') }))
  await user.click(screen.getByRole('button', { name: t('common.save') }))
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ channel_monitor_mode: 'v2', channel_monitor_default_interval_seconds: 120,
    channel_monitor_show_quota: true, channel_monitor_hide_throughput: true, channel_monitor_hide_user_ranking: true }))
})
