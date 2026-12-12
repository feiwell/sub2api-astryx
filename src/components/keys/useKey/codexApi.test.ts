import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildCodexModelCatalogUrl, buildCodexModelsManifestUrl, fetchCodexModelsManifest } from '@/api/codex'

vi.mock('@/api/url', () => ({ getGatewayBaseURL: () => 'https://gateway.example.test/prefix' }))

afterEach(() => vi.unstubAllGlobals())

describe('Codex model catalog requests', () => {
  it.each([
    ['https://gateway.example.test', 'https://gateway.example.test/v1/models'],
    ['https://gateway.example.test/v1///', 'https://gateway.example.test/v1/models'],
    ['  https://gateway.example.test/prefix/  ', 'https://gateway.example.test/prefix/v1/models'],
    ['/prefix/v1/', '/prefix/v1/models'],
    ['', 'https://gateway.example.test/prefix/v1/models'],
  ])('uses automatic catalog identity for %s', (baseUrl, catalogUrl) => {
    expect(buildCodexModelCatalogUrl(baseUrl)).toBe(catalogUrl)
    expect(buildCodexModelsManifestUrl(baseUrl)).toBe(`${catalogUrl}?format=codex`)
    expect(buildCodexModelsManifestUrl(baseUrl, '')).toBe(`${catalogUrl}?format=codex`)
  })

  it('uses an explicitly supplied client version for negotiation', () => {
    const url = new URL(buildCodexModelsManifestUrl('https://gateway.example.test', '0.200.0+custom build'))
    expect(url.pathname).toBe('/v1/models')
    expect([...url.searchParams]).toEqual([['client_version', '0.200.0+custom build']])
  })

  it('downloads the manifest with gateway identity, authentication and cancellation', async () => {
    const payload = { models: [{ slug: 'gpt-6.3-astra', display_name: '模型' }] }
    const text = JSON.stringify(payload)
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => text })
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()
    const result = await fetchCodexModelsManifest('https://gateway.example.test/prefix/', 'fixture-key', controller.signal)
    expect(fetchMock).toHaveBeenCalledWith('https://gateway.example.test/prefix/v1/models?format=codex', {
      method: 'GET',
      headers: { Accept: 'application/json', Authorization: 'Bearer fixture-key' },
      cache: 'no-store',
      signal: controller.signal,
    })
    expect(result).toEqual({
      content: JSON.stringify(payload, null, 2),
      modelCount: 1,
      responseBytes: new TextEncoder().encode(text).byteLength,
    })
  })

  it('rejects a failed response before reading a manifest', async () => {
    const text = vi.fn()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401, text }))
    await expect(fetchCodexModelsManifest('', 'fixture-key')).rejects.toThrow('status 401')
    expect(text).not.toHaveBeenCalled()
  })

  it.each([null, {}, { data: [] }, { models: {} }])('rejects a non-manifest payload %j', async (payload) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, text: async () => JSON.stringify(payload) }))
    await expect(fetchCodexModelsManifest('', 'fixture-key')).rejects.toThrow('not a valid manifest')
  })

  it('preserves a cancelled request', async () => {
    const error = new DOMException('Cancelled', 'AbortError')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error))
    await expect(fetchCodexModelsManifest('', 'fixture-key')).rejects.toBe(error)
  })
})
