import type { GroupPlatform, UpdateGroupRequest } from '@/types'
import { defaultAllowImageGenerationForPlatform } from '@/views/admin/groupsImagePricing'
import { validateProfitControlFormState, profitDecimalToPercent } from '@/views/admin/groupsProfitControl'
import { createReasoningEffortMappingRow, validateReasoningEffortMappings } from '@/views/admin/groupsReasoningEffort'

export const optionalPrices = [
  'image_price_1k',
  'image_price_2k',
  'image_price_4k',
  'video_price_480p',
  'video_price_720p',
  'video_price_1080p',
  'web_search_price_per_call',
  'search_price_per_1k',
  'audio_realtime_price_per_min',
  'audio_tts_price_per_million_chars',
  'audio_stt_price_per_hour',
] as const

export function changeGroupPlatform<T extends UpdateGroupRequest>(
  form: T,
  platform: GroupPlatform,
): UpdateGroupRequest {
  // Carry only platform-independent settings. In particular, never copy account IDs or model policies to another provider.
  const {
    name,
    description,
    i18n,
    rate_multiplier,
    rpm_limit,
    subscription_type,
    is_exclusive,
    daily_limit_usd,
    weekly_limit_usd,
    monthly_limit_usd,
    peak_rate_enabled,
    peak_start,
    peak_end,
    peak_rate_multiplier,
  } = form
  return {
    name,
    description,
    i18n,
    platform,
    rate_multiplier,
    rpm_limit,
    subscription_type,
    is_exclusive,
    daily_limit_usd,
    weekly_limit_usd,
    monthly_limit_usd,
    peak_rate_enabled,
    peak_start,
    peak_end,
    peak_rate_multiplier,
    allow_image_generation: defaultAllowImageGenerationForPlatform(platform),
  }
}

export function normalizeGroupFields<T extends UpdateGroupRequest>(form: T, editing: boolean): T {
  const out = { ...form }
  if (editing) for (const key of optionalPrices) if (out[key] === null) out[key] = -1
  for (const key of ['daily_limit_usd', 'weekly_limit_usd', 'monthly_limit_usd'] as const)
    if (out[key] === 0) out[key] = null
  if (out.allow_image_generation === false) {
    out.allow_batch_image_generation = false
    out.image_count_billing = false
  }
  if (out.allow_batch_image_generation === false) {
    out.batch_image_discount_multiplier = 0.5
    out.batch_image_hold_multiplier = 0.6
  }
  if (out.reasoning_effort_mappings)
    out.reasoning_effort_mappings = out.reasoning_effort_mappings.map(({ from, to, model, match_type }) =>
      model?.trim() ? { from, to, model: model.trim(), match_type: match_type || 'exact' } : { from, to },
    )
  return out
}

export function groupFieldProblem(form: UpdateGroupRequest, platform: GroupPlatform): string | null {
  if (!form.name?.trim()) return 'admin.groups.nameRequired'
  if (form.peak_rate_enabled && form.subscription_type === 'subscription') {
    const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/
    if (!time.test(form.peak_start ?? '') || !time.test(form.peak_end ?? '') || form.peak_start! >= form.peak_end!)
      return 'admin.groups.invalidPeakWindow'
  }
  if (form.codex_models_manifest_config?.enabled && !(form.codex_models_manifest_config.account_ids?.length))
    return 'admin.groups.codexModelsManifest.selectAtLeastOne'
  const profit = validateProfitControlFormState({
    platform,
    profit_control_enabled: !!form.profit_control_enabled,
    profit_min_margin_percent: profitDecimalToPercent(form.profit_min_margin),
    profit_safety_buffer_percent: profitDecimalToPercent(form.profit_safety_buffer),
  })
  if (profit) return `admin.groups.profitControl.${profit}`
  const errors = validateReasoningEffortMappings(
    (form.reasoning_effort_mappings ?? []).map((m) => createReasoningEffortMappingRow(m)),
    platform,
  )
  // A scope may legitimately contain multiple pairs; validate it as one row.
  const first = Object.values(errors)
    .flatMap(Object.values)
    .find((e) => e !== 'duplicateScope')
  if (first) return `admin.groups.form.${first}`
  return null
}
