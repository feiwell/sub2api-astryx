import { describe, expect, it } from 'vitest'
import type { Account } from '@/types'
import { buildAccountRequest, initialForm, typesFor } from './accountForm'

const t = (key: string) => key
const stored = { id: 3, name: 'existing', platform: 'openai', type: 'apikey', status: 'error',
  proxy_id: 7, group_ids: [11], credentials: { base_url: 'https://test.example', model_mapping: { old: 'new' } },
  extra: { quota_limit: 72, retained: true } } as unknown as Account

describe('account form payloads', () => {
  it('leaves unchanged settings out and supports explicit clears', () => {
    const form = initialForm(stored)
    expect(buildAccountRequest(form, stored, null, t).update).toEqual({})
    expect(buildAccountRequest({ ...form, groups: [], proxy: null, quota_limit: 0, key: 'replacement' }, stored, null, t).update)
      .toEqual({ group_ids: [], proxy_id: 0, credentials: { ...stored.credentials, api_key: 'replacement' }, extra: { retained: true } })
  })
  it('removes fixed schedules and saves notification changes without touching usage', () => {
    const a = { ...stored, extra: { quota_weekly_limit: 12, quota_weekly_reset_mode: 'fixed', quota_weekly_reset_hour: 3,
      quota_weekly_reset_day: 4, quota_reset_timezone: 'UTC', quota_weekly_used: 2 } }
    const form = initialForm(a)
    form.quota.weekly = { ...form.quota.weekly, fixed: false, notify: true, percentage: true, threshold: 30 }
    expect(buildAccountRequest(form, a, null, t).update?.extra).toEqual({ quota_weekly_used: 2, quota_weekly_limit: 12,
      quota_notify_weekly_enabled: true, quota_notify_weekly_threshold_type: 'percentage', quota_notify_weekly_threshold: 30 })
  })
  it.each(['oauth','setup-token'] as const)('creates %s after authorization', type => {
    const form = { ...initialForm(null), type, name: 'new' }
    expect(() => buildAccountRequest(form, null, null, t)).toThrow()
    const token = { type, credentials: { access_token: 'mock' }, extra: { org_uuid: 'org' } }
    expect(buildAccountRequest(form, null, token, t).create).toMatchObject({ ...token, name: 'new' })
  })
  it('extracts service account identity and rejects incomplete JSON', () => {
    const form = { ...initialForm(null), platform: 'gemini', type: 'service_account' as const, name: 'vertex', json: '{}' }
    expect(() => buildAccountRequest(form, null, null, t)).toThrow('vertexSaJsonMissingFields')
    form.json = JSON.stringify({ project_id: 'prj', client_email: 'example', private_key: 'mock' })
    expect(buildAccountRequest(form, null, null, t).create?.credentials).toMatchObject({ project_id: 'prj', location: 'global', service_account_json: form.json })
  })
  it('supports Bedrock signing and Vertex API keys on their respective platforms', () => {
    expect(typesFor('openai')).not.toContain('service_account')
    expect(typesFor('gemini')).toContain('service_account')
    const base = { ...initialForm(null), name: 'example' }
    expect(buildAccountRequest({ ...base, type: 'bedrock', authMode: 'sigv4', accessId: 'id', secret: 'mock' }, null, null, t).create?.credentials)
      .toMatchObject({ aws_access_key_id: 'id', aws_secret_access_key: 'mock', aws_region: 'us-east-1' })
    expect(buildAccountRequest({ ...base, platform: 'gemini', type: 'service_account', authMode: 'apikey', key: 'mock' }, null, null, t).create?.credentials)
      .toMatchObject({ auth_mode: 'apikey', api_key: 'mock', tier_id: 'vertex' })
  })
})

describe('single-account operational settings', () => {
  it('clears expiry and load factor using the API sentinels, preserves zero billing and sends only changes', () => {
    const a = { ...stored, expires_at: 1893456789, auto_pause_on_expired: true, load_factor: 6, rate_multiplier: 2 }
    const form = initialForm(a)
    expect(buildAccountRequest(form,a,null,t).update).toEqual({})
    expect(buildAccountRequest({...form, expires:'', autoPause:false, loadFactor:null, rate:0},a,null,t).update)
      .toEqual({ expires_at:0, auto_pause_on_expired:false, load_factor:0, rate_multiplier:0 })
  })
  it('updates image tiers without discarding unrelated extra, and removes the restriction when all tiers return', () => {
    const a = { ...stored, extra: { retained:true, openai_image_size_tiers:['1K'] } }
    expect(buildAccountRequest({...initialForm(a),tiers:['1K','2K']},a,null,t).update?.extra).toEqual({retained:true,openai_image_size_tiers:['1K','2K']})
    expect(buildAccountRequest({...initialForm(a),tiers:['1K','2K','4K']},a,null,t).update?.extra).toEqual({retained:true})
  })
  it('saves header overrides and whitelist alongside existing aliases; rejects conflicting model and header rows', () => {
    const form = {...initialForm(stored), whitelist:['exact'], headerEnabled:true, headerRows:[{key:1,name:'X-Client',value:'abc'}]}
    expect(buildAccountRequest(form,stored,null,t).update?.credentials).toEqual({...stored.credentials,model_mapping:{exact:'exact',old:'new'},header_override_enabled:true,header_overrides:{'x-client':'abc'}})
    expect(() => buildAccountRequest({...form,whitelist:['old']},stored,null,t)).toThrow()
    expect(() => buildAccountRequest({...form,headerRows:[...form.headerRows, {...form.headerRows[0],key:2}]},stored,null,t)).toThrow()
  })
  it('keeps billing sync managed by the probe, and preserves unrelated fields when enabling overages', () => {
    const f = {...initialForm(stored), probe:true,syncRate:true,rate:3}
    expect(buildAccountRequest(f,stored,null,t).update).toEqual({upstream_billing_probe_enabled:true,upstream_billing_rate_sync_enabled:true})
    const a = {...stored,platform:'antigravity'}
    expect(buildAccountRequest({...initialForm(a),overages:true},a,null,t).update).toEqual({extra:{...stored.extra,allow_overages:true}})
  })
  it('persists primary and alternate protocols for OpenCode Go without replacing custom endpoints', () => {
    const a = {...stored,platform:'opencode_go',credentials:{account_mode:'go',api_protocol:'adaptive',api_base_urls:{chat_completions:'https://custom.example'},base_url:'https://custom.example'}}
    const f = initialForm(a)
    expect(buildAccountRequest({...f,rules:[{pattern:'model-*',protocol:'anthropic',extraProtocols:['chat_completions']}]},a,null,t).update?.credentials).toEqual({...a.credentials,protocol_rules:[{pattern:'model-*',protocol:'anthropic',protocols:['anthropic','chat_completions']}]})
  })
})

describe('per-account scheduling threshold', () => {
  it('creates an override only for a supported API-key account, including explicit 100', () => {
    const form = { ...initialForm(null), name: 'new', key: 'fixture' }
    expect(buildAccountRequest(form, null, null, t).create?.credentials).not.toHaveProperty('account_scheduling_threshold')
    const override = { ...form, thresholdEnabled: true, thresholdPercent: 100 }
    expect(buildAccountRequest(override, null, null, t).create?.credentials.account_scheduling_threshold).toBe(100)
    expect(buildAccountRequest({ ...override, platform: 'gemini' }, null, null, t).create?.credentials).not.toHaveProperty('account_scheduling_threshold')
    expect(() => buildAccountRequest({ ...override, thresholdPercent: 101 }, null, null, t)).toThrow()
  })
  it('loads the OAuth override, omits a no-op, and clears with null without losing credentials', () => {
    const account = { ...stored, type: 'oauth' as const, credentials: { ...stored.credentials, account_scheduling_threshold: 68 } }
    const form = initialForm(account)
    expect(form).toMatchObject({ thresholdEnabled: true, thresholdPercent: 68 })
    expect(buildAccountRequest(form, account, null, t).update).not.toHaveProperty('credentials')
    expect(buildAccountRequest({ ...form, thresholdEnabled: false }, account, null, t).update?.credentials)
      .toEqual({ ...account.credentials, account_scheduling_threshold: null })
  })
})

it('preserves Antigravity creation options separately for each authorization', () => {
  const form = { ...initialForm(null), platform: 'antigravity', type: 'oauth' as const,
    name: 'fixture', project: 'override', upstreamIdHeader: 'X-Request-ID', overages: true, mixedScheduling: true, groups: [3], proxy: 8 }
  for (const token of ['test-a', 'test-b']) {
    expect(buildAccountRequest(form, null, { type: 'oauth', credentials: { refresh_token: token, project_id: 'detected' } }, t).create)
      .toMatchObject({ credentials: { refresh_token: token, project_id: 'override' }, group_ids: [3], proxy_id: 8,
        extra: { allow_overages: true, mixed_scheduling: true, upstream_request_id_header: 'X-Request-ID' } })
  }
})


describe('v0.2.29 account settings', () => {
  it('preserves and toggles service tier billing only for custom OpenAI endpoints', () => {
    const a = { ...stored, extra: { retained: true, openai_ignore_default_service_tier_downgrade: true } }
    expect(buildAccountRequest(initialForm(a), a, null, t).update).toEqual({})
    expect(buildAccountRequest({ ...initialForm(a), ignoreDefaultServiceTierDowngrade: false }, a, null, t).update?.extra)
      .toEqual({ retained: true })
    for (const baseUrl of ['', 'invalid', 'https://API.OPENAI.COM./v1', 'ftp://relay.example']) {
      const update = buildAccountRequest({ ...initialForm(a), baseUrl }, a, null, t).update
      expect(update?.extra).toEqual({ retained: true })
    }
    const create = { ...initialForm(null, 'openai'), name: 'relay', key: 'fixture', baseUrl: 'https://relay.example/v1', ignoreDefaultServiceTierDowngrade: true }
    expect(buildAccountRequest(create, null, null, t).create?.extra)
      .toEqual({ openai_ignore_default_service_tier_downgrade: true })
  })

  it('creates and explicitly disables Codex request compression for OAuth and setup tokens', () => {
    for (const type of ['oauth', 'setup-token'] as const) {
      const a = { ...stored, type, extra: { retained: true, codex_request_compression: true } }
      expect(initialForm(a).codexRequestCompression).toBe(true)
      expect(buildAccountRequest(initialForm(a), a, null, t).update).toEqual({})
      expect(buildAccountRequest({ ...initialForm(a), codexRequestCompression: false }, a, null, t).update?.extra)
        .toEqual({ retained: true, codex_request_compression: false })
      const form = { ...initialForm(null, 'openai'), name: 'oauth', type, codexRequestCompression: true }
      expect(buildAccountRequest(form, null, { type, credentials: { access_token: 'fixture' } }, t).create?.extra)
        .toEqual({ codex_request_compression: true })
    }
    expect(buildAccountRequest({ ...initialForm(stored), codexRequestCompression: true }, stored, null, t).update).toEqual({})
  })

  it('converts saved reset ratios into percentages and saves selected windows without runtime state', () => {
    const a = { ...stored, type: 'oauth' as const, extra: { retained: true, auto_reset_credit_enabled: true,
      auto_reset_credit_5h_threshold: 0.85, auto_reset_credit_7d_threshold: 0.7,
      codex_auto_reset_credit_state: { status: 'checking' as const } } }
    const form = initialForm(a)
    expect(form).toMatchObject({ autoResetCreditEnabled: true, autoResetCredit5hSelected: true,
      autoResetCredit7dSelected: true, autoResetCredit5hThreshold: 85, autoResetCredit7dThreshold: 70 })
    expect(buildAccountRequest({ ...form, autoResetCredit5hSelected: false, autoResetCredit7dThreshold: 95.5 }, a, null, t).update?.extra)
      .toEqual({ retained: true, auto_reset_credit_enabled: true, auto_reset_credit_5h_disabled: true,
        auto_reset_credit_7d_disabled: false, auto_reset_credit_5h_threshold: 0.85, auto_reset_credit_7d_threshold: 0.955 })
    expect(buildAccountRequest(form, a, null, t).update?.extra).not.toHaveProperty('codex_auto_reset_credit_state')
  })

  it('validates only enabled reset windows and retains a valid stored threshold while disabled', () => {
    const a = { ...stored, type: 'oauth' as const, extra: { auto_reset_credit_5h_threshold: 0.5 } }
    const form = { ...initialForm(a), autoResetCreditEnabled: true }
    expect(() => buildAccountRequest({ ...form, autoResetCredit5hSelected: false, autoResetCredit7dSelected: false }, a, null, t))
      .toThrow('admin.accounts.autoResetCredit.conditionRequired')
    for (const autoResetCredit5hThreshold of [NaN, Infinity, 0, 0.09, 100.1]) {
      expect(() => buildAccountRequest({ ...form, autoResetCredit5hThreshold }, a, null, t))
        .toThrow('admin.accounts.autoResetCredit.thresholdInvalid')
    }
    expect(() => buildAccountRequest({ ...form, autoResetCredit5hSelected: false, autoResetCredit5hThreshold: NaN }, a, null, t)).not.toThrow()
    expect(buildAccountRequest({ ...form, autoResetCreditEnabled: false, autoResetCredit5hThreshold: NaN }, a, null, t).update?.extra)
      .toMatchObject({ auto_reset_credit_5h_threshold: 0.5, auto_reset_credit_enabled: false })
  })

  it('leaves shadow account credentials and administrator-only settings untouched', () => {
    const a = { ...stored, type: 'oauth' as const, parent_account_id: 9 }
    expect(buildAccountRequest({ ...initialForm(a), codexRequestCompression: true, autoResetCreditEnabled: true,
      autoResetCredit5hSelected: false, autoResetCredit7dSelected: false }, a, null, t).update).toEqual({})
  })

  it('creates Ollama legacy accounts with default models and adaptive endpoints', () => {
    const form = { ...initialForm(null, 'ollama_cloud'), name: 'ollama', key: 'fixture' }
    expect(form.providerMode).toBe('ollama_legacy')
    expect(form.whitelist.length).toBeGreaterThan(0)
    const credentials = buildAccountRequest(form, null, null, t).create?.credentials
    expect(credentials).toMatchObject({ account_mode: 'ollama_legacy', api_protocol: 'adaptive' })
    expect(credentials?.api_base_urls).toHaveProperty('anthropic')
    expect(credentials?.model_mapping).toEqual(Object.fromEntries(form.whitelist.map(model => [model, model])))
    expect(credentials).not.toHaveProperty('monthly_credit_usd')
  })

  it('validates credits, preserves custom endpoints, and removes monthly credits on switching to legacy', () => {
    const a = { ...stored, platform: 'ollama_cloud', credentials: { api_key: 'secret', account_mode: 'ollama_credits',
      api_protocol: 'adaptive', monthly_credit_usd: 60, api_base_urls: { chat_completions: 'https://chat.example', anthropic: 'https://claude.example', responses: 'https://responses.example' } } }
    const form = initialForm(a)
    expect(buildAccountRequest({ ...form, monthlyCreditUsd: '300', quota_limit: 123 }, a, null, t).update)
      .toEqual({ credentials: { ...a.credentials, monthly_credit_usd: 300 } })
    for (const monthlyCreditUsd of ['', '0', '-5', 'Infinity', 'NaN', '60usd']) {
      expect(() => buildAccountRequest({ ...form, monthlyCreditUsd }, a, null, t))
        .toThrow('admin.accounts.ollamaCloud.accountMode.monthlyCreditUsdInvalid')
    }
    const switched = buildAccountRequest({ ...form, providerMode: 'ollama_legacy' }, a, null, t).update?.credentials
    expect(switched).not.toHaveProperty('monthly_credit_usd')
    expect(switched?.api_base_urls).toEqual(a.credentials.api_base_urls)
    expect(switched?.api_key).toBe('secret')
  })

  it('migrates old Ollama restrictions and allows clearing without reviving stale models', () => {
    const a = { ...stored, platform: 'ollama_cloud', credentials: { api_key: 'secret', account_mode: 'ollama_legacy' },
      extra: { retained: true, allowed_models: [' old ', 'old', '', 4] } }
    const form = initialForm(a)
    expect(form.whitelist).toEqual(['old'])
    expect(buildAccountRequest(form, a, null, t).update)
      .toEqual({ credentials: { ...a.credentials, model_mapping: { old: 'old' } }, extra: { retained: true } })
    const cleared = buildAccountRequest({ ...form, whitelist: [] }, a, null, t).update
    expect(cleared?.credentials ?? a.credentials).not.toHaveProperty('model_mapping')
    expect(cleared?.extra).toEqual({ retained: true })
    const mapped = { ...a, credentials: { ...a.credentials, model_mapping: { alias: 'target' } } }
    expect(initialForm(mapped).whitelist).toEqual([])
    expect(buildAccountRequest(initialForm(mapped), mapped, null, t).update?.extra).toEqual({ retained: true })
  })
})


it('removes malformed stale Ollama restrictions while preserving current model mappings', () => {
  const a = { ...stored, platform: 'ollama_cloud', extra: { retained: true, allowed_models: 'obsolete' } }
  const update = buildAccountRequest(initialForm(a), a, null, t).update
  expect(update?.extra).toEqual({ retained: true })
  expect(update?.credentials).toBeUndefined()
})
