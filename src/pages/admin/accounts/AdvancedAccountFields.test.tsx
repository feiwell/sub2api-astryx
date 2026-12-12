import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { AdvancedAccountFields, ConnectionProtocolFields } from './AdvancedAccountFields'
import { initialForm, type AccountForm } from './accountForm'

vi.mock('~/i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))

const wrap = (node: React.ReactNode) => <Theme theme={neutralTheme} mode="light"><LayerProvider>{node}</LayerProvider></Theme>
const form = (fields: Partial<AccountForm> = {}): AccountForm => ({ ...initialForm(null, 'openai'), ...fields })

describe('v0.2.29 native account controls', () => {
  it('shows the service tier switch only for a custom OpenAI API endpoint', () => {
    const patch = vi.fn()
    const view = render(wrap(<AdvancedAccountFields form={form({ baseUrl: 'https://relay.example' })} editing={null} patch={patch} />))
    const control = screen.getByRole('switch', { name: 'admin.accounts.openai.ignoreDefaultServiceTierDowngrade' })
    fireEvent.click(control)
    expect(patch).toHaveBeenCalledWith({ ignoreDefaultServiceTierDowngrade: true })
    view.rerender(wrap(<AdvancedAccountFields form={form({ baseUrl: 'https://api.openai.com/v1' })} editing={null} patch={patch} />))
    expect(screen.queryByRole('switch', { name: 'admin.accounts.openai.ignoreDefaultServiceTierDowngrade' })).not.toBeInTheDocument()
  })

  it('exposes OAuth compression and the selected reset windows', () => {
    const patch = vi.fn()
    render(wrap(<AdvancedAccountFields form={form({ type: 'oauth', autoResetCreditEnabled: true, autoResetCredit5hSelected: false })} editing={null} patch={patch} />))
    fireEvent.click(screen.getByRole('switch', { name: 'admin.accounts.openai.codexRequestCompression' }))
    expect(patch).toHaveBeenCalledWith({ codexRequestCompression: true })
    expect(screen.getByRole('checkbox', { name: 'admin.accounts.autoResetCredit.condition5h' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'admin.accounts.autoResetCredit.condition7d' })).toBeChecked()
  })

  it('offers monthly credit presets for Ollama credits mode', () => {
    const patch = vi.fn()
    const credits = { ...initialForm(null, 'ollama_cloud'), providerMode: 'ollama_credits' }
    const view = render(wrap(<ConnectionProtocolFields form={credits} editing={null} patch={patch} />))
    expect(screen.getByRole('textbox', { name: 'admin.accounts.ollamaCloud.accountMode.monthlyCreditUsd' })).toHaveValue('60')
    fireEvent.click(screen.getByRole('button', { name: '$300' }))
    expect(patch).toHaveBeenCalledWith({ monthlyCreditUsd: '300' })
    view.rerender(wrap(<ConnectionProtocolFields form={{ ...credits, providerMode: 'ollama_legacy' }} editing={null} patch={patch} />))
    expect(screen.queryByRole('textbox', { name: 'admin.accounts.ollamaCloud.accountMode.monthlyCreditUsd' })).not.toBeInTheDocument()
  })
})
