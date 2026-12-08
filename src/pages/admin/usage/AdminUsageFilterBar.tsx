import { memo, useCallback, useMemo, useState, type ReactNode } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Grid } from '@astryxdesign/core/Grid'
import { HStack, VStack } from '@astryxdesign/core/Stack'
import type { UsageRequestType } from '@/types'
import { getBillingModeLabel } from '@/utils/billingMode'
import { COMMON_ERROR_STATUS_CODES, requestTypeLabelKey } from '@/utils/errorBadges'
import { useI18n } from '~/i18n'
import { adminAPI } from '@/api/admin'
import { FilterSelect } from '~/pages/user/usage/UsageFilterBar'
import { USAGE_ERROR_CATEGORIES } from '~/pages/user/usage/usageQuery'
import { RemoteSearchField, type SearchMatch } from './RemoteSearchField'
import type { AdminUsageFilters, PickedOption } from './adminUsageQuery'
import type { AdminUsage } from './useAdminUsage'

export type AdminUsageTab = 'usage' | 'errors' | 'ranking'
export type FilterScope = AdminUsageTab | 'cleanup'

export interface FilterTarget {
  filters: AdminUsageFilters
  changeFilters: (patch: Partial<AdminUsageFilters>) => void
  modelNames: string[]
  groups: PickedOption[]
}

const COMPACTED_ONLY = 'compacted'
const ACCOUNT_MATCHES = 20

const REQUEST_TYPES: UsageRequestType[] = ['ws_v2', 'live', 'stream', 'sync', 'cyber']
const BILLING_MODES = ['token', 'per_request', 'image', 'video']
const BILLING_TYPE_LABEL_KEYS = ['admin.usage.billingTypeBalance', 'admin.usage.billingTypeSubscription']
const MODEL_AUDITS = [
  { value: 'mismatch', hasMismatch: true, labelKey: 'admin.usage.upstreamModelMismatchOnly' },
  { value: 'matched', hasMismatch: false, labelKey: 'admin.usage.upstreamModelMatchedOnly' },
]
const ERROR_PHASES = [
  { value: 'upstream', labelKey: 'admin.ops.errorLog.typeUpstream' },
  { value: 'account_auth', labelKey: 'admin.ops.errorLog.typeAccountAuth' },
  { value: 'request', labelKey: 'admin.ops.errorLog.typeRequest' },
  { value: 'auth', labelKey: 'admin.ops.errorLog.typeAuth' },
  { value: 'routing', labelKey: 'admin.ops.errorLog.typeRouting' },
  { value: 'internal', labelKey: 'admin.ops.errorLog.typeInternal' },
]
const STATUS_CODE_CHOICES = COMMON_ERROR_STATUS_CODES.map((code) => ({ value: String(code), label: String(code) }))

const asNumber = (value: string | null) => (value == null ? null : Number(value))
const asText = (value: number | null) => (value == null ? null : String(value))

export const AdminUsageFilterFields = memo(function AdminUsageFilterFields({
  target,
  scope,
  resetCount = 0,
}: {
  target: FilterTarget
  scope: FilterScope
  resetCount?: number
}) {
  const { t } = useI18n()
  const { filters, changeFilters, modelNames, groups } = target
  const isErrors = scope === 'errors'
  const isUsage = scope === 'usage'
  const isCleanup = scope === 'cleanup'
  const userId = filters.user?.id

  const searchUsers = useCallback(
    async (text: string): Promise<SearchMatch[]> => {
      if (!text) return []
      const users = await adminAPI.usage.searchUsers(text)
      return [...(users || [])]
        .sort((a, b) => Number(Boolean(a.deleted)) - Number(Boolean(b.deleted)))
        .map((user) => ({
          id: user.id,
          label: user.email,
          note: user.deleted ? `#${user.id} · ${t('admin.usage.userDeletedBadge')}` : `#${user.id}`,
        }))
    },
    [t],
  )

  const searchApiKeys = useCallback(
    async (text: string): Promise<SearchMatch[]> => {
      const keys = await adminAPI.usage.searchApiKeys(userId, text)
      return (keys || []).map((key) => ({ id: key.id, label: key.name || String(key.id), note: `#${key.id}` }))
    },
    [userId],
  )

  const searchAccounts = useCallback(async (text: string): Promise<SearchMatch[]> => {
    const answer = await adminAPI.accounts.list(1, ACCOUNT_MATCHES, { search: text, lite: '1' })
    return (answer.items || []).map((account) => ({ id: account.id, label: account.name, note: `#${account.id}` }))
  }, [])

  const modelChoices = useMemo(() => modelNames.map((model) => ({ value: model, label: model })), [modelNames])
  const groupChoices = useMemo(
    () => groups.map((group) => ({ value: String(group.id), label: group.label })),
    [groups],
  )
  const requestTypeChoices = useMemo(
    () => REQUEST_TYPES.map((type) => ({ value: type, label: t(requestTypeLabelKey(type)) })),
    [t],
  )
  const compactionChoices = useMemo(() => [{ value: COMPACTED_ONLY, label: t('usage.compactionOnly') }], [t])
  const billingTypeChoices = useMemo(
    () => BILLING_TYPE_LABEL_KEYS.map((labelKey, type) => ({ value: String(type), label: t(labelKey) })),
    [t],
  )
  const billingModeChoices = useMemo(
    () => BILLING_MODES.map((mode) => ({ value: mode, label: getBillingModeLabel(mode, t) })),
    [t],
  )
  const modelAuditChoices = useMemo(
    () => MODEL_AUDITS.map((audit) => ({ value: audit.value, label: t(audit.labelKey) })),
    [t],
  )
  const errorPhaseChoices = useMemo(
    () => ERROR_PHASES.map((phase) => ({ value: phase.value, label: t(phase.labelKey) })),
    [t],
  )
  const errorCategoryChoices = useMemo(
    () =>
      USAGE_ERROR_CATEGORIES.map((category) => ({
        value: category,
        label: t(`usage.errors.categories.${category}`),
      })),
    [t],
  )

  return (
    <Grid columns={{ minWidth: 190 }} gap={3}>
      <RemoteSearchField
        key={`user#${resetCount}`}
        label={t('admin.usage.userFilter')}
        placeholder={t('admin.usage.searchUserPlaceholder')}
        value={filters.user}
        onChange={(user) => changeFilters({ user, apiKey: null })}
        search={searchUsers}
      />
      <RemoteSearchField
        key={`key#${userId ?? 'everyone'}#${resetCount}`}
        label={t('usage.apiKeyFilter')}
        placeholder={t('admin.usage.searchApiKeyPlaceholder')}
        value={filters.apiKey}
        onChange={(apiKey) => changeFilters({ apiKey })}
        search={searchApiKeys}
        hasMatchesOnFocus
      />
      <FilterSelect
        label={t('usage.model')}
        allLabel={t('admin.usage.allModels')}
        choices={modelChoices}
        value={filters.model}
        onChange={(model) => changeFilters({ model })}
        hasSearch
      />
      <RemoteSearchField
        key={`account#${resetCount}`}
        label={t('admin.usage.account')}
        placeholder={t('admin.usage.searchAccountPlaceholder')}
        value={filters.account}
        onChange={(account) => changeFilters({ account })}
        search={searchAccounts}
        hasMatchesOnFocus
      />
      {!isErrors && (
        <FilterSelect
          label={t('usage.type')}
          allLabel={t('admin.usage.allTypes')}
          choices={requestTypeChoices}
          value={filters.requestType}
          onChange={(value) => changeFilters({ requestType: REQUEST_TYPES.find((type) => type === value) ?? null })}
        />
      )}
      {!isErrors && !isCleanup && (
        <FilterSelect
          label={t('usage.compactionFilter')}
          allLabel={t('usage.allCompactionTypes')}
          choices={compactionChoices}
          value={filters.isCompactedOnly ? COMPACTED_ONLY : null}
          onChange={(value) => changeFilters({ isCompactedOnly: value === COMPACTED_ONLY })}
        />
      )}
      {!isErrors && (
        <FilterSelect
          label={t('admin.usage.billingType')}
          allLabel={t('admin.usage.allBillingTypes')}
          choices={billingTypeChoices}
          value={asText(filters.billingType)}
          onChange={(value) => changeFilters({ billingType: asNumber(value) })}
        />
      )}
      {isUsage && (
        <FilterSelect
          label={t('admin.usage.billingMode')}
          allLabel={t('admin.usage.allBillingModes')}
          choices={billingModeChoices}
          value={filters.billingMode}
          onChange={(billingMode) => changeFilters({ billingMode })}
        />
      )}
      {isUsage && (
        <FilterSelect
          label={t('admin.usage.upstreamModelAudit')}
          allLabel={t('admin.usage.allUpstreamModelAudit')}
          choices={modelAuditChoices}
          value={MODEL_AUDITS.find((audit) => audit.hasMismatch === filters.hasModelMismatch)?.value ?? null}
          onChange={(value) =>
            changeFilters({ hasModelMismatch: MODEL_AUDITS.find((audit) => audit.value === value)?.hasMismatch ?? null })
          }
        />
      )}
      {isErrors && (
        <FilterSelect
          label={t('admin.ops.errorLog.type')}
          allLabel={t('admin.usage.allTypes')}
          choices={errorPhaseChoices}
          value={filters.errorPhase}
          onChange={(errorPhase) => changeFilters({ errorPhase })}
        />
      )}
      {isErrors && (
        <FilterSelect
          label={t('usage.errors.category')}
          allLabel={t('usage.errors.allCategories')}
          choices={errorCategoryChoices}
          value={filters.errorCategory}
          onChange={(errorCategory) => changeFilters({ errorCategory })}
        />
      )}
      {isErrors && (
        <FilterSelect
          label={t('admin.ops.errorLog.status')}
          allLabel={t('usage.errors.allStatuses')}
          choices={STATUS_CODE_CHOICES}
          value={asText(filters.statusCode)}
          onChange={(value) => changeFilters({ statusCode: asNumber(value) })}
        />
      )}
      <FilterSelect
        label={t('admin.usage.group')}
        allLabel={t('admin.usage.allGroups')}
        choices={groupChoices}
        value={asText(filters.groupId)}
        onChange={(value) => changeFilters({ groupId: asNumber(value) })}
        hasSearch
      />
    </Grid>
  )
})

export const AdminUsageFilterBar = memo(function AdminUsageFilterBar({
  usage,
  tab,
  trailing,
}: {
  usage: AdminUsage
  tab: AdminUsageTab
  trailing?: ReactNode
}) {
  const { t } = useI18n()
  const [resetCount, setResetCount] = useState(0)
  const reset = () => {
    usage.reset()
    setResetCount((count) => count + 1)
  }

  return (
    <VStack gap={4}>
      <AdminUsageFilterFields target={usage} scope={tab} resetCount={resetCount} />

      <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
        <Button label={t('common.reset')} variant="secondary" onClick={reset} />
        {trailing}
      </HStack>
    </VStack>
  )
})
