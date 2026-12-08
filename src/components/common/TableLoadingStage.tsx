import type { ReactNode } from 'react'
import { Spinner } from '@astryxdesign/core/Spinner'
import { useI18n } from '~/i18n'

/**
 * Wraps a populated table or stats block so that filter / pagination / sort reloads
 * give immediate visual feedback (crimson top progress bar, floating loading pill,
 * and smooth opacity dim) without collapsing table height, then fade smoothly back
 * to full contrast as soon as fresh rows arrive.
 */
export function TableLoadingStage({
  isLoading,
  showPill = true,
  children,
}: {
  isLoading: boolean
  showPill?: boolean
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className={'table-loading-stage' + (isLoading ? ' is-loading' : '')} aria-busy={isLoading || undefined}>
      {isLoading && (
        <>
          <div className="list-busy" aria-hidden="true">
            <span className="list-busy__bar" />
          </div>
          {showPill && (
            <div className="table-loading-pill" role="status" aria-live="polite">
              <Spinner size="sm" />
              <span>{t('common.loading')}</span>
            </div>
          )}
        </>
      )}
      <div className="table-loading-stage__body">{children}</div>
    </div>
  )
}
