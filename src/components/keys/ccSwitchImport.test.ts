import { describe, expect, it } from 'vitest'
import {
  CC_SWITCH_USAGE_SCRIPT,
  OPENAI_CC_SWITCH_CODEX_MODEL,
  buildCcSwitchImportDeeplink,
  resolveCcSwitchImportConfig,
  type CcSwitchClientType,
} from '@/utils/ccswitchImport'

function importParams(clientType: CcSwitchClientType, baseUrl = 'https://gateway.example.test/prefix///') {
  return new URL(buildCcSwitchImportDeeplink({
    platform: 'openai', clientType, baseUrl,
    providerName: 'Astryx 演示', apiKey: 'fixture-"key\\with-slash', usageScript: CC_SWITCH_USAGE_SCRIPT,
  })).searchParams
}

describe('CC Switch imports', () => {
  it.each([
    ['codex-http', false],
    ['codex-websocket', true],
  ] as const)('serializes %s transport in the Codex provider', (clientType, supportsWebSockets) => {
    const params = importParams(clientType)
    expect(params.get('app')).toBe('codex')
    expect(params.get('model')).toBe(OPENAI_CC_SWITCH_CODEX_MODEL)
    expect(params.get('name')).toBe('Astryx 演示')
    expect(params.get('endpoint')).toBe('https://gateway.example.test/prefix')
    expect(atob(params.get('usageScript')!)).toBe(CC_SWITCH_USAGE_SCRIPT)
    const config = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(params.get('config')!), char => char.charCodeAt(0)))).config
    expect(config).toContain(`supports_websockets = ${supportsWebSockets}\n`)
    expect(config).toContain('base_url = "https://gateway.example.test/prefix"')
    expect(config).toContain('requires_openai_auth = false')
    expect(config).toContain(`experimental_bearer_token = ${JSON.stringify(params.get('apiKey'))}`)
    expect(config).toContain('"x-openai-actor-authorization" = "local-image-extension"')
    expect(config).not.toContain('[features]')
  })

  it('preserves an explicitly supplied version path without a trailing slash', () => {
    expect(importParams('codex-http', 'https://gateway.example.test/prefix/v1/').get('endpoint'))
      .toBe('https://gateway.example.test/prefix/v1')
  })

  it('preserves the legacy caller behavior without an explicit Codex transport', () => {
    const config = JSON.parse(atob(importParams('claude').get('config')!)).config
    expect(config).not.toContain('supports_websockets')
  })

  it.each([
    ['claude', 'claude'],
    ['gemini', 'gemini'],
  ] as const)('routes Antigravity %s to its client endpoint', (clientType, app) => {
    expect(resolveCcSwitchImportConfig('antigravity', clientType, 'https://gateway.example.test/prefix/'))
      .toEqual({ app, endpoint: 'https://gateway.example.test/prefix/antigravity' })
  })

  it.each(['https://gateway.example.test', 'https://gateway.example.test/v1/'])('keeps Grok version paths stable for %s', baseUrl => {
    expect(resolveCcSwitchImportConfig('grok', 'claude', baseUrl).endpoint)
      .toBe('https://gateway.example.test/v1')
  })

  it.each(['https://gateway.example.test', 'https://gateway.example.test/v1/'])('builds one usage version segment for %s', baseUrl => {
    const usage = Function(`return ${CC_SWITCH_USAGE_SCRIPT.replace('{{baseUrl}}', baseUrl)}`)()
    expect(usage.request.url).toBe('https://gateway.example.test/v1/usage')
  })
})
