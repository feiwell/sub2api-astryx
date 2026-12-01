import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Theme } from '@astryxdesign/core/theme'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import { loadNamespace, setLocale, t } from '~/i18n'
import { AdminChannelsPage } from './AdminChannelsPage'

const api = vi.hoisted(() => ({ channels: { list: vi.fn(), update: vi.fn(), create: vi.fn() }, groups: { getAll: vi.fn() }, settings: { getWebSearchEmulationConfig: vi.fn() } }))
vi.mock('@/api/admin', () => ({ adminAPI: api }))
const channel = { id: 7, name: 'Example channel', status: 'active', group_ids: [1], created_at: '2026-11-29', features_config: { expose_response_model: true, other_feature: { enabled: true } }, model_pricing: [{ platform: 'openai', models: ['example'], billing_mode: 'token', ultrafast_multiplier: 2.75 }] }
// Admin pages render behind RouteGuard, which loads the admin catalog first.
beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))
beforeEach(() => {
  vi.clearAllMocks()
  api.channels.list.mockResolvedValue({ items: [channel], total: 1 })
  api.groups.getAll.mockResolvedValue([{ id: 1, name: 'Example group', platform: 'openai' }])
  api.settings.getWebSearchEmulationConfig.mockResolvedValue({ enabled: false })
})
function openPage() {
  render(<Theme theme={neutralTheme} mode="light"><LayerProvider><AdminChannelsPage /></LayerProvider></Theme>)
  return userEvent.setup()
}
async function editChannel() {
  const user = openPage()
  await user.click(await screen.findByRole('button', { name: t('common.edit') }))
  return { user, dialog: within(await screen.findByRole('dialog')) }
}
it('preserves tier pricing and feature settings when only renaming a channel', async () => {
  const { user, dialog } = await editChannel()
  fireEvent.change(dialog.getByDisplayValue(channel.name), { target: { value: 'Renamed' } })
  await user.click(dialog.getByRole('button', { name: t('common.update') }))
  await waitFor(() => expect(api.channels.update).toHaveBeenCalledWith(7, expect.objectContaining({ name: 'Renamed', features_config: expect.objectContaining(channel.features_config), model_pricing: [expect.objectContaining({ ultrafast_multiplier: 2.75 })] })))
})
it('can disable model disclosure and explicitly clear an existing multiplier', async () => {
  const { user, dialog } = await editChannel()
  await user.click(dialog.getByText(t('admin.channels.form.exposeResponseModel')))
  await user.click(dialog.getByRole('button', { name: 'OpenAI' }))
  await user.click(dialog.getByRole('button', { name: t('admin.ops.errorDetail.responsePreview.expand') }))
  const input = dialog.getByDisplayValue('2.75')
  await user.clear(input)
  await user.tab()
  await user.click(dialog.getByRole('button', { name: t('common.update') }))
  await waitFor(() => expect(api.channels.update).toHaveBeenCalledWith(7, expect.objectContaining({ features_config: expect.objectContaining({ ...channel.features_config, expose_response_model: false }), model_pricing: [expect.objectContaining({ ultrafast_multiplier: null })] })))
})
it('creates a channel with disclosure off by default', async () => {
  const user = openPage()
  await screen.findByText(channel.name)
  await user.click(screen.getByRole('button', { name: t('admin.channels.createChannel') }))
  const dialog = within(await screen.findByRole('dialog'))
  fireEvent.change(dialog.getByRole('textbox', { name: /Name/ }), { target: { value: 'New' } })
  await user.click(dialog.getByRole('button', { name: t('common.create') }))
  await waitFor(() => expect(api.channels.create).toHaveBeenCalledWith(expect.objectContaining({ features_config: expect.objectContaining({ expose_response_model: false }) })))
})
it('updates a custom OpenAI multiplier without changing other feature settings', async () => {
  const { user, dialog } = await editChannel()
  await user.click(dialog.getByRole('button', { name: 'OpenAI' }))
  await user.click(dialog.getByRole('button', { name: t('admin.ops.errorDetail.responsePreview.expand') }))
  const input = dialog.getByDisplayValue('2.75')
  await user.clear(input)
  await user.type(input, '3.25')
  await user.tab()
  await user.click(dialog.getByRole('button', { name: t('common.update') }))
  await waitFor(() => expect(api.channels.update).toHaveBeenCalledWith(7, expect.objectContaining({ features_config: expect.objectContaining(channel.features_config), model_pricing: [expect.objectContaining({ ultrafast_multiplier: 3.25 })] })))
})
it('does not offer Ultra Fast pricing on Anthropic channels', async () => {
  api.channels.list.mockResolvedValue({ items: [{ ...channel, model_pricing: [{ ...channel.model_pricing[0], platform: 'anthropic' }] }], total: 1 })
  api.groups.getAll.mockResolvedValue([{ id: 1, name: 'Other group', platform: 'anthropic' }])
  const { user, dialog } = await editChannel()
  await user.click(dialog.getByRole('button', { name: t('admin.groups.platforms.anthropic') }))
  await user.click(dialog.getByRole('button', { name: t('admin.ops.errorDetail.responsePreview.expand') }))
  expect(dialog.getByText(t('admin.channels.form.fastMultiplier'))).toBeVisible()
  expect(dialog.queryByText(t('admin.channels.form.ultrafastMultiplier'))).toBeNull()
})
