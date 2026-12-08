import { toAppPath } from '@/utils/appPath'
import { sanitizeUrl } from '@/utils/url'
import { Text } from '@astryxdesign/core/Text'
import { Tooltip } from '@astryxdesign/core/Tooltip'
import { useI18n } from '~/i18n'

const NO_VALUE = '-'

/**
 * Renders an upstream account cell that opens in a new browser tab when clicked:
 * - If the account name begins with an http(s) URL (e.g. `https://newapi.lldapi...`),
 *   opens that external URL directly in a new tab.
 * - Otherwise, opens `/admin/accounts?search=<account>` in a new tab so the admin
 *   lands directly on that account in Account Management.
 */
export function AccountNewTabLink({
  name,
  accountId,
}: {
  name?: string | null
  accountId?: number | null
}) {
  const { t } = useI18n()
  const trimmed = name?.trim() || ''
  if (!trimmed && !accountId) {
    return <Text type="supporting">{NO_VALUE}</Text>
  }

  const label = trimmed || `#${accountId}`
  const urlMatch = trimmed.match(/^https?:\/\/[^\s]+/i)
  const externalHref = urlMatch ? sanitizeUrl(urlMatch[0]) : ''

  const href = externalHref
    ? externalHref
    : toAppPath(`/admin/accounts?search=${encodeURIComponent(trimmed || String(accountId))}`)

  const tooltipText = externalHref
    ? t('astryx.openAccountUrlTooltip', { target: externalHref })
    : t('astryx.openAccountAdminTooltip', { name: label })

  return (
    <Tooltip content={tooltipText}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="usage-account-link"
      >
        {label}
      </a>
    </Tooltip>
  )
}
