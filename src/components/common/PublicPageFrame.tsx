import { toAppPath } from '@/utils/appPath'
import type { ReactNode } from 'react'
import { TopNav, TopNavHeading } from '@astryxdesign/core/TopNav'
import { Avatar } from '@astryxdesign/core/Avatar'
import { IconButton } from '@astryxdesign/core/IconButton'
import { Icon } from '@astryxdesign/core/Icon'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { HStack } from '@astryxdesign/core/Stack'
import { BookOpenIcon } from '@heroicons/react/24/outline'
import { sanitizeUrl } from '@/utils/url'
import { ColorModeToggle, LocaleSwitcher } from '~/layouts/HeaderControls'
import { useI18n } from '~/i18n'
import { useAppStore } from '~/stores/app'

const noticesPath = import.meta.env.DEV ? '/NOTICE' : '/licenses/NOTICE'

/**
 * Shared chrome of the public pages (home, key usage): a sticky top bar with the
 * site logo/name, language, docs and theme controls, natural document scrolling,
 * and a copyright footer with contact, documentation and source links.
 */
export function PublicPageFrame({
  children,
  endActions,
  showSiteName = true,
  hasFooterLinks = true,
}: {
  children: ReactNode
  /** Extra controls after the theme toggle (model plaza, login/dashboard). */
  endActions?: ReactNode
  showSiteName?: boolean
  /** Documentation and source links beside the copyright (the compact home page omits them). */
  hasFooterLinks?: boolean
}) {
  const { t } = useI18n()
  const siteName = useAppStore((s) => s.siteName) || 'Sub2API'
  const siteLogo = sanitizeUrl(useAppStore((s) => s.siteLogo) || '', { allowRelative: true, allowDataUrl: true })
  const docUrl = sanitizeUrl(useAppStore((s) => s.docUrl) || '')
  const contactInfo = useAppStore((s) => s.contactInfo)

  return (
    <div className="public-frame">
      <div className="public-frame__header">
        <TopNav
          label={siteName}
          heading={
            <TopNavHeading
              logo={
                <Avatar
                  src={siteLogo || toAppPath('/brand-logo.png')}
                  name={siteName}
                  size={32}
                  shape="rounded"
                  tooltip={false}
                />
              }
              heading={showSiteName ? siteName : undefined}
              headingHref="/home"
            />
          }
          endContent={
            <HStack gap={1} vAlign="center">
              <LocaleSwitcher />
              {docUrl && (
                <IconButton
                  variant="ghost"
                  icon={<Icon icon={BookOpenIcon} size="sm" />}
                  label={t('home.viewDocs')}
                  tooltip={t('home.viewDocs')}
                  href={docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              )}
              <ColorModeToggle />
              {endActions}
            </HStack>
          }
        />
      </div>
      <main className="public-frame__main">{children}</main>
      <footer className="public-frame__footer">
        <HStack gap={4} vAlign="center" hAlign="center" wrap="wrap" padding={6}>
          <Text type="supporting" color="secondary">
            &copy; {new Date().getFullYear()} {siteName}
            {hasFooterLinks && `. ${t('home.footer.allRightsReserved')}`}
          </Text>
          {contactInfo && (
            <Text type="supporting" color="secondary">
              {t('astryx.contactSupport')}：{contactInfo}
            </Text>
          )}
          {hasFooterLinks && (
            <HStack gap={4} vAlign="center">
              {docUrl && (
                <Link href={docUrl} isExternalLink type="supporting" color="secondary">
                  {t('home.docs')}
                </Link>
              )}
              <Link href={toAppPath(noticesPath)} type="supporting" color="secondary">
                {t('astryx.sourceNotices')}
              </Link>
            </HStack>
          )}
        </HStack>
      </footer>
    </div>
  )
}
