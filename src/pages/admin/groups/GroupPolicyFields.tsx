import { useEffect, useMemo, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput'
import { Grid } from '@astryxdesign/core/Grid'
import { Selector } from '@astryxdesign/core/Selector'
import { VStack, HStack } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { Tokenizer } from '@astryxdesign/core/Tokenizer'
import { TypeaheadItem, type SearchableItem, type SearchSource } from '@astryxdesign/core/Typeahead'
import type { CodexModelsManifestConfig, OpenAIMessagesDispatchModelConfig, ReasoningEffortMapping } from '@/types'
import {
  reasoningEffortOptionsForPlatform,
  reasoningEffortSourceOptionsForPlatform,
  reasoningEffortTargetOptionsForPlatform,
  supportsReasoningEffortPolicyPlatform,
} from '@/views/admin/groupsReasoningEffort'
import {
  messagesDispatchConfigToFormState,
  supportsMessagesDispatchPlatform,
} from '@/views/admin/groupsMessagesDispatch'
import { adminAPI } from '@/api/admin'
import { useI18n } from '~/i18n'
import type { GroupFieldProps } from './GroupExtraFields'

export function GroupPolicyFields({ platform, form, groupId, patch }: GroupFieldProps) {
  const { t } = useI18n(),
    tr = (key: string) => t(`admin.groups.form.${key}`)
  const rules = form.reasoning_effort_mappings ?? []
  const edit = (i: number, update: Partial<ReasoningEffortMapping>) =>
    patch({ reasoning_effort_mappings: rules.map((r, n) => (n === i ? { ...r, ...update } : r)) })
  return (
    <VStack gap={3} hAlign="stretch">
      {supportsReasoningEffortPolicyPlatform(platform) && (
        <>
          <Selector
            label={tr('maxReasoningEffort')}
            value={form.max_reasoning_effort ?? ''}
            options={[
              { value: '', label: tr('maxReasoningEffortUnlimited') },
              ...reasoningEffortOptionsForPlatform(platform),
            ]}
            onChange={(v) => patch({ max_reasoning_effort: v })}
          />
          {form.max_reasoning_effort && (
            <Selector
              label={tr('maxReasoningEffortOverLimit')}
              value={form.max_reasoning_effort_over_limit || 'downgrade'}
              options={[
                { value: 'downgrade', label: tr('maxReasoningEffortOverLimitDowngrade') },
                { value: 'deny', label: tr('maxReasoningEffortOverLimitDeny') },
              ]}
              onChange={(v) => patch({ max_reasoning_effort_over_limit: v })}
            />
          )}
          <Text type="label">{tr('reasoningEffortMappings')}</Text>
          <Text type="supporting">{tr('reasoningEffortMappingsHint')}</Text>
          {rules.map((r, i) => (
            <Grid key={i} columns={{ minWidth: 165, repeat: 'fit' }} gap={2}>
              <Selector
                label={tr('reasoningEffortMatchType')}
                value={r.match_type ?? ''}
                options={[
                  { value: '', label: tr('reasoningEffortMatchTypePlaceholder') },
                  ...(['exact', 'prefix', 'suffix'] as const).map((value, i) => ({
                    value,
                    label: tr(
                      ['reasoningEffortMatchExact', 'reasoningEffortMatchPrefix', 'reasoningEffortMatchSuffix'][i],
                    ),
                  })),
                ]}
                onChange={(v) => edit(i, { match_type: (v as ReasoningEffortMapping['match_type']) || undefined })}
              />
              <TextInput
                label={tr('reasoningEffortModel')}
                value={r.model ?? ''}
                onChange={(v) => edit(i, { model: v })}
              />
              <Selector
                label={tr('reasoningEffortFrom')}
                value={r.from}
                options={reasoningEffortSourceOptionsForPlatform(platform)}
                onChange={(v) => edit(i, { from: v })}
              />
              <Selector
                label={tr('reasoningEffortTo')}
                value={r.to}
                options={reasoningEffortTargetOptionsForPlatform(platform)}
                onChange={(v) => edit(i, { to: v })}
              />
              <Button
                label={tr('removeReasoningEffortMapping')}
                onClick={() => patch({ reasoning_effort_mappings: rules.filter((_, n) => n !== i) })}
              />
            </Grid>
          ))}
          <Button
            label={tr('addReasoningEffortMapping')}
            onClick={() => patch({ reasoning_effort_mappings: [...rules, { from: '', to: '' }] })}
          />
        </>
      )}
      {supportsMessagesDispatchPlatform(platform) && (
        <>
          <CheckboxInput
            label={t('admin.groups.openaiMessages.allowDispatch')}
            description={t('admin.groups.openaiMessages.allowDispatchHint')}
            value={!!form.allow_messages_dispatch}
            onChange={(v) => patch({ allow_messages_dispatch: v })}
          />
          {platform === 'openai' && form.allow_messages_dispatch && (
            <Messages
              value={form.messages_dispatch_model_config ?? {}}
              onChange={(v) => patch({ messages_dispatch_model_config: v })}
            />
          )}
        </>
      )}
      {groupId && platform === 'openai' && (
        <Manifest
          groupId={groupId}
          value={form.codex_models_manifest_config ?? { enabled: false, fallback_to_scheduler: false, account_ids: [] }}
          onChange={(v) => patch({ codex_models_manifest_config: v })}
        />
      )}
    </VStack>
  )
}

function Messages({
  value,
  onChange,
}: {
  value: OpenAIMessagesDispatchModelConfig
  onChange: (v: OpenAIMessagesDispatchModelConfig) => void
}) {
  const { t } = useI18n(),
    tr = (k: string) => t(`admin.groups.openaiMessages.${k}`)
  const current = messagesDispatchConfigToFormState(value),
    exact = value.exact_model_mappings ?? {}
  const [model, setModel] = useState(''),
    [target, setTarget] = useState('')
  return (
    <VStack gap={2} hAlign="stretch">
      <Grid columns={{ minWidth: 150, repeat: 'fit' }} gap={2}>
        {(['opus', 'sonnet', 'haiku'] as const).map((f) => {
          const k = `${f}_mapped_model` as const
          return (
            <TextInput
              key={k}
              label={tr(`${f}Model`)}
              value={value[k] ?? current[k]}
              onChange={(v) => onChange({ ...value, [k]: v })}
            />
          )
        })}
      </Grid>
      <Text type="label">{tr('exactMappingTitle')}</Text>
      {Object.entries(exact).map(([source, target]) => (
        <HStack key={source} gap={2} wrap="wrap">
          <Text type="body">
            {source} → {target}
          </Text>
          <Button
            label={tr('removeExactMapping')}
            onClick={() => {
              const copy = { ...exact }
              delete copy[source]
              onChange({ ...value, exact_model_mappings: copy })
            }}
          />
        </HStack>
      ))}
      <Grid columns={{ minWidth: 150, repeat: 'fit' }} gap={2}>
        <TextInput label={tr('claudeModel')} value={model} onChange={setModel} />
        <TextInput label={tr('targetModel')} value={target} onChange={setTarget} />
        <Button
          label={tr('addExactMapping')}
          isDisabled={!model.trim() || !target.trim()}
          onClick={() => {
            onChange({ ...value, exact_model_mappings: { ...exact, [model.trim()]: target.trim() } })
            setModel('')
            setTarget('')
          }}
        />
      </Grid>
    </VStack>
  )
}

function Manifest({
  groupId,
  value,
  onChange,
}: {
  groupId: number
  value: CodexModelsManifestConfig
  onChange: (v: CodexModelsManifestConfig) => void
}) {
  const { t } = useI18n(),
    tr = (k: string) => t(`admin.groups.codexModelsManifest.${k}`)
  const [labels, setLabels] = useState<Record<number, string>>({})
  useEffect(() => {
    let active = true
    const ids = value.account_ids ?? []
    void Promise.all(
      ids.map(async (id) => {
        try {
          return [id, (await adminAPI.accounts.getById(id)).name] as const
        } catch {
          return [id, `#${id}`] as const
        }
      }),
    ).then((entries) => {
      if (active && entries.length) setLabels((l) => ({ ...l, ...Object.fromEntries(entries) }))
    })
    return () => {
      active = false
    }
  }, [value.account_ids])
  const source = useMemo<SearchSource<SearchableItem>>(() => {
    const find = async (text: string) => {
      try {
        const r = await adminAPI.accounts.list(1, 20, {
          platform: 'openai',
          group: String(groupId),
          search: text.trim(),
        })
        return r.items.map((a) => ({ id: String(a.id), label: a.name }))
      } catch {
        return []
      }
    }
    return { search: find, bootstrap: () => find('') }
  }, [groupId])
  return (
    <VStack gap={2} hAlign="stretch">
      <CheckboxInput
        label={tr('enable')}
        description={tr('hint')}
        value={value.enabled}
        onChange={(v) => onChange({ ...value, enabled: v })}
      />
      {value.enabled && (
        <>
          <Tokenizer
            hasEntriesOnFocus
            minQueryLength={0}
            label={tr('accounts')}
            searchSource={source}
            value={(value.account_ids ?? []).map((id) => ({ id: String(id), label: labels[id] || `#${id}` }))}
            onChange={(items) => {
              setLabels((l) => ({ ...l, ...Object.fromEntries(items.map((x) => [x.id, x.label])) }))
              onChange({ ...value, account_ids: items.map((x) => Number(x.id)) })
            }}
            renderItem={(item) => <TypeaheadItem item={item} description={`#${item.id}`} />}
          />
          <CheckboxInput
            label={tr('fallback')}
            value={value.fallback_to_scheduler}
            onChange={(v) => onChange({ ...value, fallback_to_scheduler: v })}
          />
        </>
      )}
      <CheckboxInput
        label={tr('keepHiddenAutoModes')}
        description={tr('keepHiddenAutoModesHint')}
        value={value.keep_hidden_auto_modes ?? false}
        onChange={(v) => onChange({ ...value, keep_hidden_auto_modes: v })}
      />
    </VStack>
  )
}
