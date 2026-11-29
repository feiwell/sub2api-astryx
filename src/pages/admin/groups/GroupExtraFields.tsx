import { useMemo, useState, useRef, useEffect } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { Grid } from '@astryxdesign/core/Grid'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { Selector } from '@astryxdesign/core/Selector'
import { TextInput } from '@astryxdesign/core/TextInput'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/Stack'
import { Tokenizer } from '@astryxdesign/core/Tokenizer'
import { TypeaheadItem, type SearchSource, type SearchableItem } from '@astryxdesign/core/Typeahead'
import type { AdminGroup, GroupPlatform, GroupI18n, UpdateGroupRequest } from '@/types'
import {
  getDefaultImagePreviewPrice,
  getDefaultVideoPreviewPrice,
  defaultAllowImageGenerationForPlatform,
  supportsImagePricingPlatform,
} from '@/views/admin/groupsImagePricing'
import {
  createVideoModelPricesForm,
  grokVideoPriceResolutions,
  serializeVideoModelPrices,
  videoModelPriceFamilyRows,
} from '@/views/admin/groupsVideoModelPricing'
import {
  isProfitControlPlatform,
  profitDecimalToPercent,
  profitPercentToDecimal,
} from '@/views/admin/groupsProfitControl'
import { useI18n } from '~/i18n'
import { availableLocales } from '~/i18n/core'
import { adminAPI } from '~/lib/api/admin'
import { GroupPolicyFields } from './GroupPolicyFields'

export function GroupTranslations({ value = {}, onChange }: { value?: GroupI18n; onChange: (v: GroupI18n) => void }) {
  const { t } = useI18n()
  const [locale, setLocale] = useState('')
  return (
    <VStack gap={2} hAlign="stretch">
      <Selector
        label={t('admin.groups.translations')}
        value={locale}
        onChange={setLocale}
        options={[
          { value: '', label: t('admin.groups.i18nField.default') },
          ...availableLocales.map((l) => ({ value: l.code, label: l.name })),
        ]}
      />
      {locale &&
        (['name', 'description'] as const).map((field) => (
          <TextInput
            key={field}
            label={`${locale} · ${t(`admin.groups.form.${field}`)}`}
            value={value[locale]?.[field] || ''}
            onChange={(text) => {
              const next = { ...value },
                row = { ...next[locale] }
              if (text) row[field] = text
              else delete row[field]
              if (Object.keys(row).length) next[locale] = row
              else delete next[locale]
              onChange(next)
            }}
          />
        ))}
    </VStack>
  )
}

export type GroupFieldProps = {
  platform: GroupPlatform
  groupId?: number
  form: UpdateGroupRequest
  patch: (p: UpdateGroupRequest) => void
}
export function GroupExtraFields({
  platform,
  groupId,
  form,
  groups,
  patch,
}: GroupFieldProps & { groups: AdminGroup[] }) {
  const { t } = useI18n()
  const tr = (k: string) => t(`admin.groups.${k}`)
  const toggle = (k: keyof UpdateGroupRequest, label: string, fallback = false) => (
    <CheckboxInput label={tr(label)} value={Boolean(form[k] ?? fallback)} onChange={(v) => patch({ [k]: v })} />
  )
  const num = (k: keyof UpdateGroupRequest, label: string, fallback: number, step = 0.01) => (
    <NumberInput
      label={tr(label)}
      value={Number(form[k] ?? fallback)}
      min={0}
      step={step}
      onChange={(v) => patch({ [k]: v })}
    />
  )
  const price = (k: keyof UpdateGroupRequest, label: string) => (
    <NumberInput
      key={k}
      label={label}
      hasClear
      value={form[k] as number | null | undefined}
      min={0}
      step={0.000001}
      onChange={(v) => patch({ [k]: v })}
    />
  )
  const subscription = form.subscription_type === 'subscription'
  const image = form.allow_image_generation ?? (!groupId && defaultAllowImageGenerationForPlatform(platform))
  const videoPrices = createVideoModelPricesForm(form.video_model_prices)
  const source = useMemo<SearchSource<SearchableItem>>(() => {
    const options = groups
      .filter(
        (g) => g.id !== groupId && (g.account_count ?? 0) > 0 && (platform === 'composite' || g.platform === platform),
      )
      .map((g) => ({ id: String(g.id), label: `${g.name} (${g.platform}, #${g.id})` }))
    return {
      bootstrap: () => options,
      search: (text) => options.filter((o) => o.label.toLowerCase().includes(text.toLowerCase())),
    }
  }, [platform, groups, groupId])
  return (
    <VStack gap={4} hAlign="stretch">
      <Selector
        label={tr('subscription.type')}
        isDisabled={!!groupId}
        description={tr(groupId ? 'subscription.typeNotEditable' : 'subscription.typeHint')}
        value={form.subscription_type ?? 'standard'}
        options={['standard', 'subscription'].map((value) => ({ value, label: tr(`subscription.${value}`) }))}
        onChange={(v) =>
          patch(
            v === 'subscription'
              ? { subscription_type: 'subscription', is_exclusive: true }
              : {
                  subscription_type: 'standard',
                  is_exclusive: false,
                  daily_limit_usd: null,
                  weekly_limit_usd: null,
                  monthly_limit_usd: null,
                  peak_rate_enabled: false,
                  peak_start: '',
                  peak_end: '',
                  peak_rate_multiplier: 1,
                },
          )
        }
      />
      {!subscription && toggle('is_exclusive', 'form.exclusive')}
      {num('rpm_limit', 'form.rpmLimit', 0, 1)}
      {subscription && (
        <>
          <Grid columns={{ minWidth: 160, repeat: 'fit' }} gap={3}>
            {price('daily_limit_usd', tr('subscription.dailyLimit'))}
            {price('weekly_limit_usd', tr('subscription.weeklyLimit'))}
            {price('monthly_limit_usd', tr('subscription.monthlyLimit'))}
          </Grid>
          {toggle('peak_rate_enabled', 'peakRate.enable')}
          {form.peak_rate_enabled && (
            <Grid columns={{ minWidth: 150, repeat: 'fit' }} gap={3}>
              <TextInput
                label={tr('peakRate.peakStart')}
                value={form.peak_start ?? ''}
                placeholder="09:00"
                onChange={(v) => patch({ peak_start: v })}
              />
              <TextInput
                label={tr('peakRate.peakEnd')}
                value={form.peak_end ?? ''}
                placeholder="18:00"
                onChange={(v) => patch({ peak_end: v })}
              />
              {num('peak_rate_multiplier', 'peakRate.peakMultiplier', 1)}
            </Grid>
          )}
        </>
      )}
      <Tokenizer
        hasEntriesOnFocus
        minQueryLength={0}
        label={tr('copyAccounts.title')}
        description={tr(groupId ? 'copyAccounts.hintEdit' : 'copyAccounts.hint')}
        searchSource={source}
        value={(form.copy_accounts_from_group_ids ?? []).map((id) => ({
          id: String(id),
          label: groups.find((g) => g.id === id)?.name || `#${id}`,
        }))}
        onChange={(items) => patch({ copy_accounts_from_group_ids: items.map((i) => Number(i.id)) })}
        renderItem={(item) => <TypeaheadItem item={item} />}
      />
      {isProfitControlPlatform(platform) && (
        <>
          {toggle('profit_control_enabled', 'profitControl.enable')}
          {form.profit_control_enabled && (
            <Grid columns={{ minWidth: 180, repeat: 'fit' }} gap={3}>
              {(['profit_min_margin', 'profit_safety_buffer'] as const).map((k, i) => (
                <NumberInput
                  key={k}
                  label={tr(i ? 'profitControl.safetyBuffer' : 'profitControl.minMargin')}
                  value={profitDecimalToPercent(form[k])}
                  min={0}
                  max={99.99}
                  step={0.01}
                  onChange={(n) => patch({ [k]: profitPercentToDecimal(n) })}
                />
              ))}
            </Grid>
          )}
        </>
      )}
      {supportsImagePricingPlatform(platform) && (
        <Collapsible defaultIsOpen={false} trigger={tr('imagePricing.title')}>
          <VStack gap={3} hAlign="stretch">
            <Text type="supporting">{tr('imagePricing.description')}</Text>
            <CheckboxInput
              label={tr('imagePricing.allowImageGeneration')}
              value={image}
              onChange={(v) =>
                patch(
                  v
                    ? { allow_image_generation: true }
                    : {
                        allow_image_generation: false,
                        allow_batch_image_generation: false,
                        image_count_billing: false,
                      },
                )
              }
            />
            {toggle('image_rate_independent', 'imagePricing.independentMultiplier')}
            {form.image_rate_independent && num('image_rate_multiplier', 'imagePricing.imageMultiplier', 1)}
            {image &&
              ['openai', 'composite'].includes(platform) &&
              toggle('image_count_billing', 'imagePricing.perImageBilling')}
            <Grid columns={{ minWidth: 145, repeat: 'fit' }} gap={3}>
              {(['1k', '2k', '4k'] as const).map((r) => price(`image_price_${r}`, `${r.toUpperCase()} (USD)`))}
            </Grid>
            <Text type="supporting">
              {tr('imagePricing.finalPricePreview')}:{' '}
              {(['1k', '2k', '4k'] as const)
                .map(
                  (r) =>
                    `${r.toUpperCase()} $${Number(((form[`image_price_${r}`] ?? getDefaultImagePreviewPrice(platform, `image_price_${r}`) ?? 0) * ((form.image_rate_independent ? form.image_rate_multiplier : form.rate_multiplier) ?? 1)).toFixed(6))}`,
                )
                .join(' · ')}
            </Text>
            {platform === 'gemini' && image && (
              <>
                {toggle('allow_batch_image_generation', 'imagePricing.allowBatchImageGeneration')}
                {form.allow_batch_image_generation && (
                  <>
                    {num('batch_image_discount_multiplier', 'imagePricing.batchDiscountMultiplier', 0.5)}
                    {num('batch_image_hold_multiplier', 'imagePricing.batchHoldMultiplier', 0.6)}
                  </>
                )}
              </>
            )}
          </VStack>
        </Collapsible>
      )}
      {platform === 'grok' && (
        <Collapsible defaultIsOpen={false} trigger={tr('videoPricing.title')}>
          <VStack gap={3} hAlign="stretch">
            <Text type="supporting">{tr('videoPricing.description')}</Text>
            {toggle('video_rate_independent', 'videoPricing.independentMultiplier')}
            {form.video_rate_independent && num('video_rate_multiplier', 'videoPricing.videoMultiplier', 1)}
            <Grid columns={{ minWidth: 145, repeat: 'fit' }} gap={3}>
              {grokVideoPriceResolutions.map(({ key }) => price(`video_price_${key}`, `${key} (USD/s)`))}
            </Grid>
            <Text type="supporting">
              {tr('videoPricing.finalPricePreview')}:{' '}
              {grokVideoPriceResolutions
                .map(
                  ({ key }) =>
                    `${key} $${Number(((form[`video_price_${key}`] ?? getDefaultVideoPreviewPrice(platform, `video_price_${key}`) ?? 0) * ((form.video_rate_independent ? form.video_rate_multiplier : form.rate_multiplier) ?? 1)).toFixed(6))}/s`,
                )
                .join(' · ')}
            </Text>
            <Text type="label">{tr('videoPricing.modelOverridesTitle')}</Text>
            {videoModelPriceFamilyRows(videoPrices).map(({ key: family }) => (
              <VStack key={family} gap={1}>
                <Text type="supporting">{family}</Text>
                <Grid columns={{ minWidth: 145, repeat: 'fit' }} gap={3}>
                  {grokVideoPriceResolutions.map(({ key }) => (
                    <NumberInput
                      key={key}
                      label={`${family} · ${key} (USD/s)`}
                      hasClear
                      min={0}
                      step={0.000001}
                      value={videoPrices[family]?.[key] == null ? null : Number(videoPrices[family][key])}
                      onChange={(v) =>
                        patch({
                          video_model_prices: serializeVideoModelPrices({
                            ...videoPrices,
                            [family]: { ...videoPrices[family], [key]: v },
                          }),
                        })
                      }
                    />
                  ))}
                </Grid>
              </VStack>
            ))}
            {price('search_price_per_1k', tr('explicitPricing.searchPricePer1k'))}
            {price('audio_realtime_price_per_min', tr('voicePricing.audioRealtimePerMin'))}
            {price('audio_tts_price_per_million_chars', tr('voicePricing.audioTtsPerMillionChars'))}
            {price('audio_stt_price_per_hour', tr('voicePricing.audioSttPerHour'))}
          </VStack>
        </Collapsible>
      )}
      {platform === 'openai' && (
        <>
          {price('web_search_price_per_call', tr('webSearchPricing.pricePerCall'))}
          <Text type="supporting">
            {t('admin.groups.webSearchPricing.finalPricePreview', {
              price: `$${Number(((form.web_search_price_per_call ?? 0.01) * (form.rate_multiplier ?? 1)).toFixed(6))}`,
            })}
          </Text>
        </>
      )}
      {platform === 'antigravity' && toggle('mcp_xml_inject', 'mcpXml.title', true)}
      {['openai', 'anthropic', 'gemini', 'antigravity'].includes(platform) && (
        <>
          {toggle('require_oauth_only', 'accountFilters.oauthOnly')}
          {toggle('require_privacy_set', 'accountFilters.privacySetOnly')}
        </>
      )}
      {['openai', 'composite'].includes(platform) && (
        <>
          {toggle('force_openai_fast', 'openaiFast.force')}
          {toggle('force_openai_ultrafast', 'openaiFast.forceUltrafast')}
          {toggle('free_openai_fast', 'openaiFast.free')}
          <LiveField enabled={!!form.allow_live} onChange={(v) => patch({ allow_live: v })} />
        </>
      )}
      <GroupPolicyFields form={form} patch={patch} groupId={groupId} platform={platform} />
    </VStack>
  )
}
function LiveField({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  const { t } = useI18n()
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const [confirm, setConfirm] = useState(false),
    [checking, setChecking] = useState(false)
  const toggle = async (v: boolean) => {
    if (!v) {
      setConfirm(false)
      onChange(false)
      return
    }
    setChecking(true)
    try {
      const capability = await adminAPI.groups.getLiveCapability()
      if (!mounted.current) return
      if (capability.supported) onChange(true)
      else setConfirm(true)
    } catch {
      setConfirm(true)
    } finally {
      setChecking(false)
    }
  }
  return (
    <VStack gap={2}>
      <CheckboxInput
        label={t('admin.groups.openaiLive.allow')}
        description={t('admin.groups.openaiLive.hint')}
        value={enabled}
        isDisabled={checking}
        onChange={(v) => void toggle(v)}
      />
      {confirm && (
        <>
          <Text type="supporting">{t('admin.groups.openaiLive.unsupportedMessage')}</Text>
          <Button
            label={t('admin.groups.openaiLive.enableAnyway')}
            onClick={() => {
              setConfirm(false)
              onChange(true)
            }}
          />
          <Button label={t('common.cancel')} onClick={() => setConfirm(false)} />
        </>
      )}
    </VStack>
  )
}
