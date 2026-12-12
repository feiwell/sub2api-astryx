import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import type { AdminGroup, CompositeRouteDecision } from '@/types'
import { loadNamespace, setLocale, t } from '~/i18n'
import { CompositeRoutesDialog } from './CompositeRoutesDialog'

const api = vi.hoisted(() => ({ list: vi.fn(), preview: vi.fn() }))
vi.mock('@/api/admin', () => ({ adminAPI: { groups: {
  listCompositeRoutes: api.list,
  previewCompositeRoute: api.preview,
} } }))

const baseDecision: CompositeRouteDecision = {
  matched: true,
  source: 'route',
  group_id: 42,
  public_model: 'public-model',
  target_platform: 'anthropic',
  upstream_model: 'provider-model',
  endpoint: 'any',
}

beforeAll(() => setLocale('en').then(() => loadNamespace('admin')))
beforeEach(() => {
  api.list.mockReset().mockResolvedValue([])
  api.preview.mockReset().mockResolvedValue(baseDecision)
})

async function preview(decision: CompositeRouteDecision) {
  api.preview.mockResolvedValue(decision)
  const user = userEvent.setup()
  render(<Theme theme={neutralTheme} mode="light"><LayerProvider>
    <CompositeRoutesDialog group={{ id: 42, name: 'Relay', platform: 'composite' } as AdminGroup} onClose={vi.fn()} />
  </LayerProvider></Theme>)
  const inputs = screen.getAllByRole('textbox', { name: t('admin.groups.compositeRoutes.publicModel') })
  await user.type(inputs[inputs.length - 1], '  public-model  ')
  await user.click(screen.getByRole('button', { name: t('admin.groups.compositeRoutes.preview') }))
  await waitFor(() => expect(api.preview).toHaveBeenCalledWith(42, { model: 'public-model', endpoint: 'any' }))
  await screen.findByText(t(decision.matched ? 'admin.groups.compositeRoutes.matched' : 'admin.groups.compositeRoutes.notMatched'))
}

it('shows candidate platform badges, including Ollama, and the explicit upstream model', async () => {
  await preview({ ...baseDecision, source: 'account_pool', candidate_platforms: ['openai', 'ollama_cloud'] })
  const platforms = screen.getByText(t('admin.groups.compositeRoutes.candidatePlatforms')).parentElement!
  expect(within(platforms).getByText('OpenAI')).toBeVisible()
  expect(within(platforms).getByText('Ollama Cloud')).toBeVisible()
  expect(within(platforms).queryByText('Claude')).toBeNull()
  expect(within(platforms).getByText('Ollama Cloud').closest('[data-wrap="wrap"]')).not.toBeNull()
  expect(screen.getByText('provider-model')).toBeVisible()
  expect(screen.queryByText('public-model')).toBeNull()
  expect(screen.getByText(t('admin.groups.compositeRoutes.sources.accountPool'))).toBeVisible()
})

it.each([
  { name: 'missing candidates', candidates: undefined },
  { name: 'empty candidates', candidates: [] },
])('falls back to the target platform and public model with $name', async ({ candidates }) => {
  await preview({ ...baseDecision, source: 'account_model', target_platform: 'ollama_cloud', upstream_model: '', candidate_platforms: candidates })
  expect(screen.queryByText(t('admin.groups.compositeRoutes.candidatePlatforms'))).toBeNull()
  expect(screen.getByTitle('Ollama Cloud')).toBeVisible()
  expect(screen.getByText('public-model')).toBeVisible()
  expect(screen.getByText(t('admin.groups.compositeRoutes.sources.accountModel'))).toBeVisible()
})

it.each([
  ['route', 'route'],
  ['detector', 'detector'],
  ['account_model', 'accountModel'],
  ['account_pool', 'accountPool'],
])('localizes the %s source', async (source, key) => {
  await preview({ ...baseDecision, source })
  expect(screen.getByText(t(`admin.groups.compositeRoutes.sources.${key}`))).toBeVisible()
})

it('keeps unknown source labels readable', async () => {
  await preview({ ...baseDecision, source: 'future_router' })
  expect(screen.getByText('future_router')).toBeVisible()
})

it('shows the reason when no route matches', async () => {
  await preview({ ...baseDecision, matched: false, reason: 'No eligible account', candidate_platforms: ['ollama_cloud'] })
  expect(screen.getByText('No eligible account')).toBeVisible()
  expect(screen.queryByText(t('admin.groups.compositeRoutes.candidatePlatforms'))).toBeNull()
  expect(screen.queryByText('provider-model')).toBeNull()
})
