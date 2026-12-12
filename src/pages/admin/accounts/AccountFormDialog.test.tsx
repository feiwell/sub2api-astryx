import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import type { Account } from '@/types'
import { loadNamespace, setLocale, t } from '~/i18n'
import { getModelsByPlatform } from '@/composables/useModelWhitelist'
import { AccountFormDialog } from './AccountFormDialog'

const api = vi.hoisted(() => ({ update: vi.fn(), create: vi.fn(), syncUpstreamModels: vi.fn() }))
vi.mock('@/api/admin', () => ({ adminAPI: { accounts: api,
  settings: { getSettings: async () => ({}) }, proxies: { getAll: async () => [] } } }))
vi.mock('~/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }))
beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))

const account = { id: 9, name: 'Ollama fixture', platform: 'ollama_cloud', type: 'apikey', status: 'active',
  credentials: { api_key: 'fixture', account_mode: 'ollama_credits', api_protocol: 'adaptive', monthly_credit_usd: 60,
    base_url: 'https://relay.example/v1', api_base_urls: { chat_completions: 'https://relay.example/v1', anthropic: 'https://relay.example' } },
  extra: { quota_limit: 100, retained: true } } as unknown as Account

function setup(editing: Account) {
  const saved = vi.fn()
  api.update.mockResolvedValue(editing)
  render(<Theme theme={neutralTheme} mode="light"><LayerProvider>
    <AccountFormDialog isOpen editing={editing} groups={[]} onClose={vi.fn()} onSaved={saved} />
  </LayerProvider></Theme>)
  return saved
}

describe('Ollama account editing', () => {
  it('creates an Ollama account from its dedicated entry with the default whitelist', async () => {
    const saved = vi.fn()
    api.create.mockResolvedValue({ id: 10 })
    api.syncUpstreamModels.mockResolvedValue({ models: [] })
    render(<Theme theme={neutralTheme} mode="light"><LayerProvider>
      <AccountFormDialog isOpen editing={null} groups={[]} onClose={vi.fn()} onSaved={saved} />
    </LayerProvider></Theme>)
    fireEvent.click(screen.getByRole('button', { name: 'Ollama Cloud' }))
    expect(screen.getByRole('button', { name: 'Ollama Cloud' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.change(screen.getByLabelText(t('admin.accounts.accountName'), { exact: false }), { target: { value: 'New Ollama' } })
    fireEvent.change(screen.getByLabelText(t('admin.accounts.apiKey'), { exact: true }), { target: { value: 'fixture' } })
    fireEvent.click(screen.getByRole('button', { name: t('common.save') }))
    await waitFor(() => expect(saved).toHaveBeenCalledTimes(1))
    expect(api.create).toHaveBeenCalledTimes(1)
    expect(api.create.mock.calls[0][0]).toMatchObject({ platform: 'ollama_cloud', type: 'apikey', credentials: {
      account_mode: 'ollama_legacy', api_protocol: 'adaptive', api_key: 'fixture',
      model_mapping: Object.fromEntries(getModelsByPlatform('ollama_cloud').map(model => [model, model])),
    } })
  })

  it('hides generic quotas in credits mode and submits the edited monthly credit', async () => {
    const saved = setup(account)
    expect(screen.queryByRole('button', { name: t('astryx.accountSectionQuota') })).not.toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox', { name: t('admin.accounts.ollamaCloud.accountMode.monthlyCreditUsd') }), { target: { value: '300' } })
    fireEvent.click(screen.getByRole('button', { name: t('common.save') }))
    await waitFor(() => expect(saved).toHaveBeenCalledTimes(1))
    expect(api.update).toHaveBeenCalledWith(9, { credentials: { ...account.credentials, monthly_credit_usd: 300 } })
  })

  it('migrates historical whitelist entries on saving a legacy account', async () => {
    const legacy = { ...account, credentials: { api_key: 'fixture', account_mode: 'ollama_legacy' },
      extra: { retained: true, allowed_models: ['gpt-oss:120b'] } }
    const saved = setup(legacy)
    expect(screen.getByRole('button', { name: t('astryx.accountSectionQuota') })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: t('admin.accounts.ollamaCloud.accountMode.monthlyCreditUsd') })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: t('common.save') }))
    await waitFor(() => expect(saved).toHaveBeenCalledTimes(1))
    expect(api.update).toHaveBeenCalledWith(9, { credentials: { ...legacy.credentials,
      model_mapping: { 'gpt-oss:120b': 'gpt-oss:120b' } }, extra: { retained: true } })
  })
})
