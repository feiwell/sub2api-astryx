import { useEffect, useState } from 'react'
import { FeatureFlags, resolveFeatureFlag } from '@/utils/featureFlags'
import { Page } from '~/components/common/Page'
import { ProbeGridSkeleton } from '~/components/common/PageSkeletons'
import { useI18n } from '~/i18n'
import { useAppStore } from '~/stores/app'
import { StatusV1View } from './monitor/StatusV1View'
import { StatusV2View } from './monitor/StatusV2View'

export function MonitorPage() {
  const { t } = useI18n()
  const settings = useAppStore((s) => s.publicSettings)
  const [isReady, setIsReady] = useState(() => useAppStore.getState().publicSettingsLoaded)

  useEffect(() => {
    void useAppStore
      .getState()
      .fetchPublicSettings()
      .finally(() => setIsReady(true))
  }, [])

  if (!isReady) {
    return (
      <Page title={t('channelStatus.title')} description={t('channelStatus.description')}>
        <ProbeGridSkeleton />
      </Page>
    )
  }
  const isV1 = resolveFeatureFlag(settings, FeatureFlags.channelMonitor) && settings?.channel_monitor_mode !== 'v2'
  return isV1 ? <StatusV1View /> : <StatusV2View />
}
