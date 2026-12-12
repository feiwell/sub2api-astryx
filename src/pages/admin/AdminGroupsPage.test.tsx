import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import { loadNamespace, setLocale, t } from '~/i18n'
import { useAuthStore } from '~/stores/auth'
import { AdminGroupsPage } from './AdminGroupsPage'

const api = vi.hoisted(() => ({
  list: vi.fn(),
  duplicate: vi.fn(),
  delete: vi.fn(),
  getById: vi.fn(),
  getAllIncludingInactive: vi.fn(),
  getCapacitySummary: vi.fn(),
  getUsageSummary: vi.fn(),
  getModelAllowlistCandidates: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
}))
vi.mock('@/api/admin', () => ({ adminAPI: { groups: api } }))

function renderGroups() {
  return render(
    <Theme theme={neutralTheme} mode="light">
      <LayerProvider>
        <AdminGroupsPage />
      </LayerProvider>
    </Theme>,
  )
}

// Admin pages render behind RouteGuard, which loads the admin catalog first.
beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))
beforeEach(() => {
  useAuthStore.setState({ runMode: 'standard' })
  api.list.mockResolvedValue({
    items: [
      { id: 41, name: 'Atlas', platform: 'openai', status: 'active', rate_multiplier: 1 },
      { id: 42, name: 'Relay', platform: 'composite', status: 'active', rate_multiplier: 1 },
    ],
  })
  api.getAllIncludingInactive.mockResolvedValue([])
  api.getCapacitySummary.mockResolvedValue([])
  api.getUsageSummary.mockResolvedValue([])
  api.getModelAllowlistCandidates.mockResolvedValue([])
  api.update.mockResolvedValue({})
  api.duplicate.mockResolvedValue({ name: 'Relay copy' })
})

describe('group row actions', () => {
  it('keeps Edit and More visible and offers routes only on composite groups', async () => {
    const user = userEvent.setup()
    renderGroups()
    const row = await screen.findByRole('row', { name: /Atlas/ })
    expect(within(row).getAllByRole('button')).toHaveLength(2)
    expect(within(row).getByRole('button', { name: t('common.edit') })).toBeVisible()
    await user.click(within(row).getByRole('button', { name: /More.*Atlas/ }))
    const menu = await screen.findByRole('menu')
    expect(within(menu).getByRole('menuitem', { name: t('admin.groups.rateMultipliers') })).toBeVisible()
    expect(within(menu).getByRole('menuitem', { name: t('admin.groups.rpmOverrides') })).toBeVisible()
    expect(within(menu).queryByRole('menuitem', { name: t('admin.groups.compositeRoutes.action') })).toBeNull()
    expect(within(menu).getAllByRole('menuitem').at(-1)).toHaveTextContent(t('common.delete'))
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: /More.*Relay/ }))
    expect(await screen.findByRole('menuitem', { name: t('admin.groups.compositeRoutes.action') })).toBeVisible()
    await user.click(screen.getByRole('menuitem', { name: t('admin.groups.duplicate') }))
    await waitFor(() => expect(api.duplicate).toHaveBeenCalledWith(42))
  })

  it('keeps the delete confirmation in simple mode without exposing advanced actions', async () => {
    useAuthStore.setState({ runMode: 'simple' })
    const user = userEvent.setup()
    renderGroups()
    await user.click(await screen.findByRole('button', { name: /More.*Relay/ }))
    const menu = await screen.findByRole('menu')
    expect(within(menu).getAllByRole('menuitem')).toHaveLength(1)
    await user.click(within(menu).getByRole('menuitem', { name: t('common.delete') }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/Relay/)).toBeVisible()
    expect(api.delete).not.toHaveBeenCalled()
    await user.click(within(dialog).getByRole('button', { name: t('common.cancel') }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.delete).not.toHaveBeenCalled()
  })
})

it('fetches the next server page and resets to the first page on search', async () => {
  const user = userEvent.setup()
  api.list.mockImplementation(async (page: number) => ({
    total: 34,
    items: [{ id: page, name: `Page ${page} group`, platform: 'openai', rate_multiplier: 1, status: 'active' }],
  }))
  renderGroups()
  await user.click(await screen.findByRole('button', { name: /next page/i }))
  expect(await screen.findByText('Page 2 group')).toBeVisible()
  await user.type(screen.getByRole('textbox', { name: t('common.search') }), 'y')
  await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(1, 20, expect.objectContaining({ search: 'y' })))
})

it('edits a full OpenAI group without clearing its manifest, model pricing or stored media prices', async () => {
  const user = userEvent.setup()
  api.getById.mockResolvedValue({
    id: 41,
    name: 'Atlas',
    platform: 'openai',
    rate_multiplier: 1,
    status: 'active',
    subscription_type: 'standard',
    force_openai_ultrafast: false,
    codex_models_manifest_config: { enabled: false, account_ids: [], fallback_to_scheduler: true },
    image_price_1k: 0.2,
  })
  renderGroups()
  const row = await screen.findByRole('row', { name: /Atlas/ })
  await user.click(within(row).getByRole('button', { name: t('common.edit') }))
  const dialog = await screen.findByRole('dialog')
  await user.click(within(dialog).getByRole('checkbox', { name: t('admin.groups.openaiFast.forceUltrafast') }))
  await user.click(within(dialog).getByRole('button', { name: t('common.save') }))
  await waitFor(() =>
    expect(api.update).toHaveBeenCalledWith(41, expect.objectContaining({ force_openai_ultrafast: true })),
  )
  for (const k of ['model_pricing', 'image_price_1k', 'codex_models_manifest_config', 'model_routing'])
    expect(api.update.mock.calls[0][1]).not.toHaveProperty(k)
})

it('creates a subscription group with a daily quota and sends the exclusive flag', async () => {
  const user = userEvent.setup()
  api.create.mockResolvedValue({})
  renderGroups()
  await user.click(await screen.findByRole('button', { name: t('admin.groups.createGroup') }))
  const dialog = within(await screen.findByRole('dialog'))
  await user.type(dialog.getByRole('textbox', { name: /Group Name/ }), 'Subscription pool')
  await user.click(dialog.getByRole('combobox', { name: /Billing Type/ }))
  await user.click(await screen.findByRole('option', { name: t('admin.groups.subscription.subscription') }))
  const limit = dialog.getByLabelText(t('admin.groups.subscription.dailyLimit'))
  await user.type(limit, '25')
  await user.tab()
  await user.click(dialog.getByRole('button', { name: t('common.create') }))
  await waitFor(() =>
    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Subscription pool',
        subscription_type: 'subscription',
        is_exclusive: true,
        daily_limit_usd: 25,
      }),
    ),
  )
})


it('opens a group whose manifest omits account_ids', async () => {
  const user = userEvent.setup()
  api.getById.mockResolvedValue({
    id: 41, name: 'Atlas', platform: 'openai', rate_multiplier: 1,
    status: 'active', subscription_type: 'standard',
    codex_models_manifest_config: { enabled: true, fallback_to_scheduler: true },
  })
  renderGroups()
  const row = await screen.findByRole('row', { name: /Atlas/ })
  await user.click(within(row).getByRole('button', { name: t('common.edit') }))
  expect(await screen.findByRole('dialog')).toBeVisible()
})

it('saves hidden auto modes independently of pinned accounts and preserves the other manifest options', async () => {
  const user = userEvent.setup()
  const manifest = { enabled: false, account_ids: [], fallback_to_scheduler: true }
  api.getById.mockResolvedValue({ id: 41, name: 'Atlas', platform: 'openai', status: 'active', rate_multiplier: 1,
    subscription_type: 'standard', codex_models_manifest_config: manifest })
  renderGroups()
  const row = await screen.findByRole('row', { name: /Atlas/ })
  await user.click(within(row).getByRole('button', { name: t('common.edit') }))
  const dialog = within(await screen.findByRole('dialog'))
  await user.click(dialog.getByRole('checkbox', { name: t('admin.groups.codexModelsManifest.keepHiddenAutoModes') }))
  await user.click(dialog.getByRole('button', { name: t('common.save') }))
  await waitFor(() => expect(api.update).toHaveBeenCalledWith(41, expect.objectContaining({
    codex_models_manifest_config: { ...manifest, keep_hidden_auto_modes: true },
  })))
})

it('renders the Ollama Cloud platform badge from the platform catalog', async () => {
  api.list.mockResolvedValue({ total: 1, items: [
    { id: 51, name: 'Ollama pool', platform: 'ollama_cloud', rate_multiplier: 1, status: 'active' },
  ] })
  renderGroups()
  const row = await screen.findByRole('row', { name: /Ollama pool/ })
  expect(within(row).getByText('Ollama Cloud')).toBeVisible()
})
