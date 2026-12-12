import { getGatewayBaseURL } from '@/api/url'
import { useState } from 'react'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Layout, LayoutContent, LayoutFooter } from '@astryxdesign/core/Layout'
import { ClickableCard } from '@astryxdesign/core/ClickableCard'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { Text } from '@astryxdesign/core/Text'
import { Grid } from '@astryxdesign/core/Grid'
import { HStack, VStack } from '@astryxdesign/core/Stack'
import { CommandLineIcon, SparklesIcon } from '@heroicons/react/24/outline'
import type { ApiKey, PublicSettings } from '@/types'
import { CC_SWITCH_USAGE_SCRIPT, buildCcSwitchImportDeeplink, type CcSwitchClientType } from '@/utils/ccswitchImport'
import { useI18n } from '~/i18n'
import { toast } from '~/lib/toast'

/**
 * "Import to CC Switch" for an API key row (port of KeysView.vue
 * importToCcswitch): OpenAI keys choose their transport and Antigravity keys
 * choose their client before opening the ccswitch:// deeplink.
 */
export function useCcSwitchImport(publicSettings: PublicSettings | null) {
  const { t } = useI18n()
  const [pendingKey, setPendingKey] = useState<ApiKey | null>(null)
  const selectingCodexTransport = pendingKey?.group?.platform === 'openai'
  const clientOptions = selectingCodexTransport
    ? [
        { clientType: 'codex-http', label: 'codexHttp', icon: CommandLineIcon },
        { clientType: 'codex-websocket', label: 'codexWebSocket', icon: CommandLineIcon },
      ] as const
    : [
        { clientType: 'claude', label: 'claudeCode', icon: CommandLineIcon },
        { clientType: 'gemini', label: 'geminiCli', icon: SparklesIcon },
      ] as const

  const executeImport = (row: ApiKey, clientType: CcSwitchClientType) => {
    const deeplink = buildCcSwitchImportDeeplink({
      baseUrl: publicSettings?.api_base_url || getGatewayBaseURL(),
      platform: row.group?.platform || 'anthropic',
      clientType,
      providerName: (publicSettings?.site_name || 'sub2api').trim() || 'sub2api',
      apiKey: row.key,
      usageScript: CC_SWITCH_USAGE_SCRIPT,
    })
    try {
      window.open(deeplink, '_self')
      // Still focused right after means no protocol handler took the link.
      setTimeout(() => {
        if (document.hasFocus()) toast.error(t('keys.ccSwitchNotInstalled'))
      }, 100)
    } catch {
      toast.error(t('keys.ccSwitchNotInstalled'))
    }
  }

  const importKey = (row: ApiKey) => {
    const platform = row.group?.platform || 'anthropic'
    if (platform === 'antigravity' || platform === 'openai') {
      setPendingKey(row)
      return
    }
    executeImport(row, platform === 'gemini' ? 'gemini' : 'claude')
  }

  const selectClient = (clientType: CcSwitchClientType) => {
    const row = pendingKey
    setPendingKey(null)
    if (row) executeImport(row, clientType)
  }

  const clientSelectDialog = (
    <Dialog isOpen={pendingKey !== null} onOpenChange={(open) => !open && setPendingKey(null)} width={480}>
      <Layout
        header={<DialogHeader title={t(selectingCodexTransport ? 'keys.ccsClientSelect.transportTitle' : 'keys.ccsClientSelect.title')} onOpenChange={(open) => !open && setPendingKey(null)} />}
        content={
          <LayoutContent>
            <VStack gap={4}>
              {!selectingCodexTransport && <Text color="secondary">{t('keys.ccsClientSelect.description')}</Text>}
              <Grid columns={2} gap={3}>
                {clientOptions.map((option) => (
                  <ClickableCard
                    key={option.clientType}
                    label={t(`keys.ccsClientSelect.${option.label}`)}
                    onClick={() => selectClient(option.clientType)}
                    padding={4}
                  >
                    <VStack gap={2} hAlign="center">
                      <Icon icon={option.icon} size="lg" color="secondary" />
                      <Text weight="medium" justify="center">
                        {t(`keys.ccsClientSelect.${option.label}`)}
                      </Text>
                      <Text type="supporting" justify="center">
                        {t(`keys.ccsClientSelect.${option.label}Desc`)}
                      </Text>
                    </VStack>
                  </ClickableCard>
                ))}
              </Grid>
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter>
            <HStack hAlign="end">
              <Button label={t('common.cancel')} variant="secondary" onClick={() => setPendingKey(null)} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  )

  return { importKey, clientSelectDialog }
}
