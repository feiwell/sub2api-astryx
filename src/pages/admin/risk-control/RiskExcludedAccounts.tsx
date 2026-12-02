import { useMemo, useRef, useState } from 'react'
import { Tokenizer } from '@astryxdesign/core/Tokenizer'
import { TypeaheadItem, type SearchSource, type SearchableItem } from '@astryxdesign/core/Typeahead'
import { riskControlAPI, type ContentModerationExcludedAccount } from '@/api/admin/riskControl'
import { useI18n } from '~/i18n'
import { SettingsSection } from './RiskSettingsParts'
import type { RiskSettings } from './useRiskSettings'

type Item = SearchableItem<ContentModerationExcludedAccount>
const toItem = (account: ContentModerationExcludedAccount): Item => ({
  id: String(account.id), label: account.name || `#${account.id}`, auxiliaryData: account,
})

export function RiskExcludedAccounts({ settings }: { settings: RiskSettings }) {
  const { t } = useI18n()
  const tr = (key: string) => t(`admin.riskControl.excludedAccounts.${key}`)
  const { all_groups, group_ids, excluded_accounts } = settings.draft
  const emptyScope = !all_groups && group_ids.length === 0
  const [failed, setFailed] = useState(false)
  const generation = useRef(0)
  const source = useMemo<SearchSource<Item>>(() => {
    const find = async (text: string) => {
      if (emptyScope) return []
      const seq = ++generation.current
      try {
        const found = await riskControlAPI.searchAccounts({ search: text.trim(), all_groups,
          group_ids: all_groups ? undefined : group_ids, limit: 20 })
        if (seq !== generation.current) return []
        setFailed(false)
        return found.map(toItem)
      } catch {
        if (seq === generation.current) setFailed(true)
        return []
      }
    }
    return { search: find, bootstrap: () => find('') }
  }, [emptyScope, all_groups, group_ids])
  return <SettingsSection title={tr('title')} hint={tr('hint')}>
    <Tokenizer<Item> label={tr('title')} isLabelHidden width="100%" hasClear hasEntriesOnFocus minQueryLength={0}
      placeholder={tr(emptyScope ? 'selectGroupFirst' : 'searchPlaceholder')}
      description={emptyScope ? tr('selectGroupFirst') : undefined}
      status={failed ? { type: 'error', message: tr('searchFailed') } : undefined}
      searchSource={source} value={excluded_accounts.map(toItem)}
      onChange={(items) => settings.edit({ excluded_accounts: items.flatMap(item => item.auxiliaryData ? [item.auxiliaryData] : []) })}
      renderItem={item => <TypeaheadItem item={item} description={`#${item.id} · ${item.auxiliaryData?.platform} · ${item.auxiliaryData?.type}`} />}
    />
  </SettingsSection>
}
