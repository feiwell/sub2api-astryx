import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { MonitorAccountField } from './MonitorAccountField'

const accounts = vi.hoisted(() => ({ list: vi.fn(), getById: vi.fn() }))
vi.mock('@/api/admin', () => ({ adminAPI: { accounts } }))
vi.mock('~/i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))

const oauth = { id: 1, name: 'Valid OAuth', platform: 'openai', type: 'oauth' }
const apiKey = { id: 82, name: 'API key', platform: 'openai', type: 'apikey' }

it('requests only OpenAI OAuth accounts on focus and search, even if the API returns other types', async () => {
  accounts.list.mockResolvedValue({ items: [apiKey, oauth] })
  render(<MonitorAccountField accountId={null} provider="openai" onChange={vi.fn()} showProblem={false} />)
  const input = screen.getByRole('combobox')
  fireEvent.focus(input)
  expect(await screen.findByRole('option', { name: /Valid OAuth/ })).toBeVisible()
  expect(screen.queryByRole('option', { name: /API key/ })).toBeNull()
  expect(accounts.list).toHaveBeenCalledWith(1, 50, { platform: 'openai', type: 'oauth' })
  fireEvent.change(input, { target: { value: 'Valid' } })
  await waitFor(() => expect(accounts.list).toHaveBeenCalledWith(1, 50, { platform: 'openai', type: 'oauth', search: 'Valid' }))
})

it('explains the empty state when no eligible OpenAI accounts are returned', async () => {
  accounts.list.mockResolvedValue({ items: [] })
  render(<MonitorAccountField accountId={null} provider="openai" onChange={vi.fn()} showProblem={false} />)
  fireEvent.focus(screen.getByRole('combobox'))
  expect(await screen.findByText('admin.channelMonitor.form.openAIQuotaAccountEmpty')).toBeVisible()
  expect(screen.getByText('admin.channelMonitor.form.openAIQuotaAccountHint')).toBeVisible()
})

it('clears a saved OpenAI account that no longer supports quota', async () => {
  accounts.getById.mockResolvedValue(apiKey)
  const onChange = vi.fn()
  render(<MonitorAccountField accountId={82} provider="openai" onChange={onChange} showProblem={false} />)
  await waitFor(() => expect(onChange).toHaveBeenCalledWith(null))
})

it('does not impose the OpenAI OAuth restriction on other providers', async () => {
  accounts.list.mockResolvedValue({ items: [{ ...apiKey, platform: 'anthropic', type: 'setup-token', name: 'Setup token' }] })
  render(<MonitorAccountField accountId={null} provider="anthropic" onChange={vi.fn()} showProblem={false} />)
  fireEvent.focus(screen.getByRole('combobox'))
  expect(await screen.findByRole('option', { name: /Setup token/ })).toBeVisible()
  expect(accounts.list).toHaveBeenCalledWith(1, 50, { platform: 'anthropic' })
})


it('offers native Ollama Cloud API-key accounts without an OAuth filter', async () => {
  accounts.list.mockResolvedValue({ items: [{ ...apiKey, platform: 'ollama_cloud', name: 'Ollama credits' }, oauth] })
  render(<MonitorAccountField accountId={null} provider="ollama_cloud" onChange={vi.fn()} showProblem={false} />)
  fireEvent.focus(screen.getByRole('combobox'))
  expect(await screen.findByRole('option', { name: /Ollama credits/ })).toBeVisible()
  expect(screen.queryByRole('option', { name: /Valid OAuth/ })).toBeNull()
  expect(accounts.list).toHaveBeenCalledWith(1, 50, { platform: 'ollama_cloud' })
})
