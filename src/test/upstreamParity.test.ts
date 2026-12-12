import { describe, expect, it } from 'vitest'
import { normalizePlatformQuotasMap, sanitizePlatformQuotasMap } from '@/api/admin/settings'
import { defaultCNAdaptiveBaseUrls, defaultProviderApiProtocol, parseOllamaMonthlyCreditUsd, providerAccountModes } from '@/components/account/credentialsBuilder'
import { isCustomOpenAIBaseUrl } from '@/components/account/openaiServiceTierBilling'
import { getModelsByPlatform } from '@/composables/useModelWhitelist'
import { listPlatformIds } from '@/constants/platformCatalog'

describe('v0.2.29 platform compatibility', () => {
  it('keeps unrecognized platform quotas through normalization and saving', () => {
    const normalized = normalizePlatformQuotasMap({ future_provider: { daily: 0, weekly: 12, monthly: null } })
    normalized.openai!.daily = 8
    expect(sanitizePlatformQuotasMap(normalized).future_provider).toEqual({ daily: 0, weekly: 12, monthly: null })
    expect(sanitizePlatformQuotasMap(normalized).openai!.daily).toBe(8)
  })

  it('sanitizes non-finite and negative limits without discarding zero', () => {
    expect(sanitizePlatformQuotasMap({ custom: { daily: NaN, weekly: Infinity, monthly: -1 } }).custom)
      .toEqual({ daily: null, weekly: null, monthly: null })
    expect(sanitizePlatformQuotasMap({ custom: { daily: 0, weekly: 1.5, monthly: 10 } }).custom)
      .toEqual({ daily: 0, weekly: 1.5, monthly: 10 })
  })

  it('registers both Ollama modes with adaptive endpoints and curated models', () => {
    expect(listPlatformIds()).toContain('ollama_cloud')
    expect(providerAccountModes('ollama_cloud')).toEqual(['ollama_legacy', 'ollama_credits'])
    expect(defaultProviderApiProtocol('ollama_cloud')).toBe('adaptive')
    expect(defaultCNAdaptiveBaseUrls('ollama_cloud', 'ollama_credits')).toEqual({
      chat_completions: 'https://ollama.com/v1', anthropic: 'https://ollama.com', responses: 'https://ollama.com/v1',
    })
    expect(getModelsByPlatform('ollama_cloud')).toContain('gpt-oss:120b')
    expect(getModelsByPlatform('openai')).toContain('gpt-6.3-astra')
  })

  it.each(['', '0', '-5', 'Infinity', 'NaN'])('rejects an invalid monthly pool %s', (input) => {
    expect(parseOllamaMonthlyCreditUsd(input)).toBeNull()
  })

  it.each([['60', 60], ['300', 300], ['12.5', 12.5]])('accepts monthly pool %s', (input, expected) => {
    expect(parseOllamaMonthlyCreditUsd(String(input))).toBe(expected)
  })

  it.each([
    ['', false], [null, false], [undefined, false], ['https://api.openai.com/v1', false],
    ['HTTPS://API.OPENAI.COM./v1', false], ['https://relay.example.test/v1', true],
    ['http://localhost:8080/v1', true], ['not-a-url', false], ['ftp://relay.example.test', false],
  ])('classifies the billing override base URL %s', (url, expected) => {
    expect(isCustomOpenAIBaseUrl(url)).toBe(expected)
  })
})
