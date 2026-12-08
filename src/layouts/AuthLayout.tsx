import { toAppPath } from '@/utils/appPath'
import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { Card } from '@astryxdesign/core/Card'
import { Heading } from '@astryxdesign/core/Heading'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { HStack, VStack } from '@astryxdesign/core/Stack'
import { sanitizeUrl } from '@/utils/url'
import { useI18n } from '~/i18n'
import { useAppStore } from '~/stores/app'
import { ColorModeToggle, LocaleSwitcher } from './HeaderControls'

const noticesPath = import.meta.env.DEV ? '/NOTICE' : '/licenses/NOTICE'
const UPSTREAM_DEFAULT_SUBTITLE = 'Subscription to API Conversion Platform'

/** Centered card frame for login / register / password pages (port of AuthLayout.vue). */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}) {
  const { t, locale } = useI18n()
  const siteName = useAppStore((s) => s.siteName) || 'Sub2API'
  const siteLogo = sanitizeUrl(useAppStore((s) => s.siteLogo) || '', { allowRelative: true, allowDataUrl: true })
  const rawSubtitle = useAppStore((s) => s.siteSubtitle)
  const siteSubtitle =
    !rawSubtitle || (rawSubtitle === UPSTREAM_DEFAULT_SUBTITLE && locale.startsWith('zh'))
      ? t('astryx.defaultSubtitle')
      : rawSubtitle

  return (
    <div className="auth-page">
      <div className="auth-toolbar">
        <LocaleSwitcher />
        <ColorModeToggle />
      </div>
      <div className="auth-center">
        <VStack gap={5} hAlign="center" width="100%" style={{ maxWidth: 420 }}>
          <VStack gap={1.5} hAlign="center">
            <RouterLink to="/" className="auth-brand-link" aria-label={`${siteName} - ${t('astryx.backToHome')}`}>
              <img
                src={siteLogo || toAppPath('/brand-mascot.png')}
                alt=""
                width={48}
                height={48}
                style={{ objectFit: 'contain' }}
              />
              <Heading level={2}>{siteName}</Heading>
            </RouterLink>
            <Text type="supporting" color="secondary" justify="center">
              {siteSubtitle}
            </Text>
          </VStack>
          <Card className="auth-card" width="100%">
            <VStack gap={4} hAlign="stretch">
              <VStack gap={1} hAlign="center">
                <Heading level={3}>{title}</Heading>
                {subtitle && (
                  <Text type="body" color="secondary" justify="center">
                    {subtitle}
                  </Text>
                )}
              </VStack>
              {children}
            </VStack>
          </Card>
          {footer && (
            <HStack gap={1} justify="center">
              {footer}
            </HStack>
          )}
          <HStack gap={3} vAlign="center" hAlign="center" wrap="wrap">
            <Text type="supporting" color="secondary">
              &copy; {new Date().getFullYear()} {siteName}
            </Text>
            <Link href={toAppPath(noticesPath)} type="supporting" color="secondary">
              {t('astryx.sourceNotices')}
            </Link>
          </HStack>
        </VStack>
      </div>
    </div>
  )
}
