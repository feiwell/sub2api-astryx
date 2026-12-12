import { describe, expect, it } from 'vitest'
import { buildBulkUpdatePayload, createBulkEditForm, createEnabledFields, hasAnyBulkFieldEnabled, resolveBulkEditCapabilities } from './bulkEditPayload'

describe('v0.2.29 bulk account updates', () => {
  it('applies service tier billing only to OpenAI API-key targets and writes false explicitly', () => {
    const enabled = { ...createEnabledFields(), ignoreDefaultServiceTierDowngrade: true }
    const form = createBulkEditForm()
    const caps = resolveBulkEditCapabilities(['openai'], ['apikey'])
    expect(hasAnyBulkFieldEnabled(form, enabled, caps)).toBe(true)
    expect(buildBulkUpdatePayload(form, enabled, caps))
      .toEqual({ extra: { openai_ignore_default_service_tier_downgrade: false } })
    expect(buildBulkUpdatePayload({ ...form, ignoreDefaultServiceTierDowngrade: true }, enabled, caps))
      .toEqual({ extra: { openai_ignore_default_service_tier_downgrade: true } })
    expect(buildBulkUpdatePayload(form, enabled, resolveBulkEditCapabilities(['openai', 'anthropic'], ['apikey']))).toBeNull()
    expect(buildBulkUpdatePayload(form, enabled, resolveBulkEditCapabilities(['openai'], ['oauth']))).toBeNull()
  })

  it('applies compression to OAuth and setup tokens with an explicit off value', () => {
    const enabled = { ...createEnabledFields(), codexRequestCompression: true }
    const form = createBulkEditForm()
    const caps = resolveBulkEditCapabilities(['openai'], ['oauth', 'setup-token'])
    expect(hasAnyBulkFieldEnabled(form, enabled, caps)).toBe(true)
    expect(buildBulkUpdatePayload({ ...form, codexRequestCompression: true }, enabled, caps))
      .toEqual({ extra: { codex_request_compression: true } })
    expect(buildBulkUpdatePayload(form, enabled, caps)).toEqual({ extra: { codex_request_compression: false } })
    expect(buildBulkUpdatePayload(form, enabled, resolveBulkEditCapabilities(['openai'], ['apikey']))).toBeNull()
  })

  it('updates all Ollama endpoints when changing a base URL', () => {
    const enabled = { ...createEnabledFields(), baseUrl: true }
    const form = { ...createBulkEditForm(), baseUrl: ' https://relay.example/v1/ ' }
    expect(buildBulkUpdatePayload(form, enabled, resolveBulkEditCapabilities(['ollama_cloud'], ['apikey'])))
      .toEqual({ credentials: { base_url: 'https://relay.example/v1/', api_base_urls: {
        chat_completions: 'https://relay.example/v1/', responses: 'https://relay.example/v1/', anthropic: 'https://relay.example',
      } } })
    expect(buildBulkUpdatePayload(form, enabled, resolveBulkEditCapabilities(['ollama_cloud', 'openai'], ['apikey'])))
      .toEqual({ credentials: { base_url: 'https://relay.example/v1/' } })
  })

  it('clears old Ollama restrictions through the JSONB merge sentinel', () => {
    const enabled = { ...createEnabledFields(), modelRestriction: true }
    const caps = resolveBulkEditCapabilities(['ollama_cloud', 'openai'], ['apikey'])
    expect(buildBulkUpdatePayload(createBulkEditForm(), enabled, caps))
      .toEqual({ credentials: { model_mapping: {} }, extra: { allowed_models: null } })
    expect(buildBulkUpdatePayload({ ...createBulkEditForm(), allowedModels: ['new'] }, enabled, caps))
      .toEqual({ credentials: { model_mapping: { new: 'new' } }, extra: { allowed_models: null } })
    expect(buildBulkUpdatePayload(createBulkEditForm(), createEnabledFields(), caps)).toBeNull()
  })
})
