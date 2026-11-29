import { describe, expect, it } from 'vitest'
import { changeGroupPlatform, groupFieldProblem, normalizeGroupFields } from './groupFields'

describe('group form payload boundaries', () => {
  it('keeps zero as a valid free price, distinguishes clear from untouched, and clears subscription limits', () => {
    const values = { image_price_1k: 0, web_search_price_per_call: null, daily_limit_usd: 0 }
    expect(normalizeGroupFields(values, true)).toEqual({
      image_price_1k: 0,
      web_search_price_per_call: -1,
      daily_limit_usd: null,
    })
    expect(normalizeGroupFields(values, false).web_search_price_per_call).toBeNull()
  })
  it('resets provider-specific fields but keeps independent subscription settings', () => {
    const next = changeGroupPlatform(
      {
        name: 'Pool',
        rpm_limit: 10,
        subscription_type: 'subscription',
        daily_limit_usd: 20,
        force_openai_ultrafast: true,
        copy_accounts_from_group_ids: [1],
        reasoning_effort_mappings: [{ from: 'high', to: 'low' }],
      },
      'gemini',
    )
    expect(next).toMatchObject({ rpm_limit: 10, daily_limit_usd: 20, allow_image_generation: true })
    for (const key of ['force_openai_ultrafast', 'copy_accounts_from_group_ids', 'reasoning_effort_mappings'])
      expect(next).not.toHaveProperty(key)
  })
  it('rejects an empty enabled manifest, invalid peak window and impossible margins', () => {
    expect(
      groupFieldProblem(
        { name: 'A', codex_models_manifest_config: { enabled: true, account_ids: [], fallback_to_scheduler: true } },
        'openai',
      ),
    ).toContain('selectAtLeastOne')
    expect(
      groupFieldProblem(
        {
          name: 'A',
          subscription_type: 'subscription',
          peak_rate_enabled: true,
          peak_start: '23:00',
          peak_end: '09:00',
        },
        'openai',
      ),
    ).toContain('invalidPeakWindow')
    expect(
      groupFieldProblem(
        { name: 'A', profit_control_enabled: true, profit_min_margin: 0.8, profit_safety_buffer: 0.2 },
        'openai',
      ),
    ).toContain('sumTooHigh')
  })
  it('allows multiple distinct reasoning mappings per scope but rejects conflicting sources', () => {
    const rules = [
      { model: 'gpt', match_type: 'prefix' as const, from: 'high', to: 'low' },
      { model: 'gpt', match_type: 'prefix' as const, from: 'xhigh', to: 'deny' },
    ]
    expect(groupFieldProblem({ name: 'A', reasoning_effort_mappings: rules }, 'openai')).toBeNull()
    expect(groupFieldProblem({ name: 'A', reasoning_effort_mappings: [rules[0], rules[0]] }, 'openai')).toContain(
      'duplicateFrom',
    )
  })
})
