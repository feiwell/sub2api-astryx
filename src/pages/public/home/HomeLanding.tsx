import { useState } from 'react'
import { HStack, VStack } from '@astryxdesign/core/Stack'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { Button } from '@astryxdesign/core/Button'
import { Badge } from '@astryxdesign/core/Badge'
import { Icon } from '@astryxdesign/core/Icon'
import { Token } from '@astryxdesign/core/Token'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Card } from '@astryxdesign/core/Card'
import { Grid } from '@astryxdesign/core/Grid'
import { Divider } from '@astryxdesign/core/Divider'
import { Table, type TableColumn } from '@astryxdesign/core/Table'
import {
  ArrowRightIcon,
  ArrowsRightLeftIcon,
  BanknotesIcon,
  BookOpenIcon,
  ChartBarIcon,
  CheckCircleIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  KeyIcon,
  MagnifyingGlassIcon,
  ServerStackIcon,
  ShieldCheckIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import { sanitizeUrl } from '@/utils/url'
import { useI18n } from '~/i18n'
import { useAppStore } from '~/stores/app'
import { ANTIGRAVITY, CLAUDE, GEMINI, GPT } from './providerBrands'
import { QuickStart } from './QuickStart'

const COMPARISON_ROWS = ['pricing', 'models', 'management', 'stability', 'control'] as const

interface ComparisonRow extends Record<string, unknown> {
  key: string
  feature: string
  official: string
  ours: string
}

function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <VStack gap={2} hAlign="center">
      <Heading level={2} justify="center" textWrap="balance">
        {title}
      </Heading>
      {description && (
        <Text color="secondary" justify="center" textWrap="balance">
          {description}
        </Text>
      )}
    </VStack>
  )
}

/**
 * Developer-first landing page: asymmetric split hero with live multi-protocol QuickStart
 * in the first viewport, provider matrix, feature overview, responsive comparison (table on
 * desktop, stacked cards on mobile), and closing CTA with direct support contact.
 */
export function HomeLanding({
  eyebrow,
  startHref,
  startLabel,
}: {
  eyebrow: string
  startHref: string
  startLabel: string
}) {
  const { t } = useI18n()
  const docUrl = sanitizeUrl(useAppStore((s) => s.docUrl) || '')
  const apiBaseUrl = useAppStore((s) => s.apiBaseUrl)
  const contactInfo = useAppStore((s) => s.contactInfo)
  const [contactCopied, setContactCopied] = useState(false)

  const tags = [
    { icon: ArrowsRightLeftIcon, label: t('home.tags.subscriptionToApi') },
    { icon: ShieldCheckIcon, label: t('home.tags.stickySession') },
    { icon: ChartBarIcon, label: t('home.tags.realtimeBilling') },
  ]
  const providers = [
    { brand: CLAUDE, name: t('home.providers.claude') },
    { brand: GPT, name: 'GPT' },
    { brand: GEMINI, name: t('home.providers.gemini') },
    { brand: ANTIGRAVITY, name: t('home.providers.antigravity') },
  ]
  const features = [
    { icon: ServerStackIcon, title: t('home.features.unifiedGateway'), description: t('home.features.unifiedGatewayDesc') },
    { icon: UserGroupIcon, title: t('home.features.multiAccount'), description: t('home.features.multiAccountDesc') },
    { icon: BanknotesIcon, title: t('home.features.balanceQuota'), description: t('home.features.balanceQuotaDesc') },
  ]
  const comparison: ComparisonRow[] = COMPARISON_ROWS.map((key) => ({
    key,
    feature: t(`home.comparison.items.${key}.feature`),
    official: t(`home.comparison.items.${key}.official`),
    ours: t(`home.comparison.items.${key}.us`),
  }))
  const comparisonColumns: TableColumn<ComparisonRow>[] = [
    {
      key: 'feature',
      header: t('home.comparison.headers.feature'),
      renderCell: (row) => <Text weight="medium">{row.feature}</Text>,
    },
    {
      key: 'official',
      header: t('home.comparison.headers.official'),
      renderCell: (row) => <Text color="secondary">{row.official}</Text>,
    },
    {
      key: 'ours',
      header: t('home.comparison.headers.us'),
      renderCell: (row) => (
        <HStack gap={1.5} vAlign="center">
          <Icon icon={CheckCircleIcon} size="sm" color="success" />
          <Text weight="medium">{row.ours}</Text>
        </HStack>
      ),
    },
  ]

  const startButton = (
    <Button
      variant="primary"
      size="lg"
      href={startHref}
      label={startLabel}
      endContent={<Icon icon={ArrowRightIcon} size="sm" color="inherit" />}
    />
  )

  const handleCopyContact = async () => {
    if (!contactInfo || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(contactInfo)
      setContactCopied(true)
      window.setTimeout(() => setContactCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="home-landing">
      <div className="home-landing-wrap">
        <VStack gap={10}>
          {/* Above-the-fold asymmetric split hero: pitch + CTAs left, interactive QuickStart right */}
          <section className="home-hero-grid">
            <div className="home-hero-copy">
              <Badge label={eyebrow} />
              <Heading
                level={1}
                type="display-2"
                textWrap="balance"
                style={{ wordBreak: 'keep-all', overflowWrap: 'anywhere' }}
              >
                {t('home.heroSubtitle')}
              </Heading>
              <Text type="large" color="secondary" textWrap="balance" style={{ maxWidth: 520 }}>
                {t('home.heroDescription')}
              </Text>
              <HStack gap={3} wrap="wrap">
                {startButton}
                {docUrl ? (
                  <Button
                    variant="secondary"
                    size="lg"
                    href={docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    label={t('home.viewDocs')}
                    icon={<Icon icon={BookOpenIcon} size="sm" />}
                  />
                ) : (
                  <Button
                    variant="secondary"
                    size="lg"
                    href="/key-usage"
                    label={t('astryx.keyUsageEntry')}
                    icon={<Icon icon={MagnifyingGlassIcon} size="sm" />}
                  />
                )}
              </HStack>
              <HStack gap={2} wrap="wrap">
                {tags.map((tag) => (
                  <Token key={tag.label} icon={<Icon icon={tag.icon} color="accent" />} label={tag.label} />
                ))}
              </HStack>
            </div>

            <VStack gap={3} width="100%">
              <QuickStart apiBaseUrl={apiBaseUrl} label={t('home.providers.title')} />
            </VStack>
          </section>

          {/* Supported providers strip */}
          <VStack gap={5} hAlign="center">
            <SectionTitle title={t('home.providers.title')} description={t('home.providers.description')} />
            <VStack gap={3} hAlign="center" width="100%">
              <Token size="lg" icon={<Icon icon={KeyIcon} color="accent" />} label={t('astryx.homeOneKey')} />
              <Grid columns={{ minWidth: 150, max: 4 }} gap={3} width="100%">
                {providers.map(({ brand, name }) => (
                  <Card key={name} padding={4} className="home-provider-card">
                    <HStack gap={3} vAlign="center">
                      <Icon icon={brand} size="lg" />
                      <VStack gap={0.5}>
                        <Text weight="bold">{name}</Text>
                        <HStack gap={1.5} vAlign="center">
                          <StatusDot variant="success" label={t('home.providers.supported')} />
                          <Text type="supporting" color="secondary">
                            {t('home.providers.supported')}
                          </Text>
                        </HStack>
                      </VStack>
                    </HStack>
                  </Card>
                ))}
              </Grid>
            </VStack>
            <Token color="gray" label={`${t('home.providers.more')} · ${t('home.providers.soon')}`} />
          </VStack>

          {/* Feature cards + responsive comparison (table on desktop, stacked cards on mobile) */}
          <VStack gap={5}>
            <SectionTitle title={t('home.comparison.title')} />
            <Grid columns={{ minWidth: 220, max: 3 }} gap={4}>
              {features.map((feature) => (
                <Card key={feature.title} padding={6}>
                  <VStack gap={3}>
                    <Icon icon={feature.icon} size="lg" color="accent" />
                    <Heading level={3}>{feature.title}</Heading>
                    <Text color="secondary">{feature.description}</Text>
                  </VStack>
                </Card>
              ))}
            </Grid>

            <div className="comparison-desktop">
              <Card padding={2}>
                <Table data={comparison} columns={comparisonColumns} idKey="key" />
              </Card>
            </div>

            <div className="comparison-mobile">
              {comparison.map((row) => (
                <Card key={row.key} padding={4}>
                  <VStack gap={2}>
                    <Text weight="semibold">{row.feature}</Text>
                    <Divider />
                    <div className="comparison-mobile-row">
                      <Text type="supporting" color="secondary">
                        {t('home.comparison.headers.official')}
                      </Text>
                      <Text type="supporting" color="secondary">
                        {row.official}
                      </Text>
                    </div>
                    <div className="comparison-mobile-row">
                      <Text type="supporting" weight="medium" color="accent">
                        {t('home.comparison.headers.us')}
                      </Text>
                      <HStack gap={1.5} vAlign="center">
                        <Icon icon={CheckCircleIcon} size="sm" color="success" />
                        <Text type="supporting" weight="medium">
                          {row.ours}
                        </Text>
                      </HStack>
                    </div>
                  </VStack>
                </Card>
              ))}
            </div>
          </VStack>

          {/* Closing call to action + support contact */}
          <Card padding={8} className="home-cta-card">
            <VStack gap={4} hAlign="center">
              <Heading level={2} justify="center" textWrap="balance">
                {t('home.cta.title')}
              </Heading>
              <HStack gap={3} hAlign="center" wrap="wrap">
                {startButton}
                {contactInfo && (
                  <Button
                    variant="secondary"
                    size="lg"
                    type="button"
                    icon={<Icon icon={contactCopied ? CheckIcon : ClipboardDocumentIcon} size="sm" />}
                    label={contactCopied ? `${t('astryx.copied')} · ${contactInfo}` : `${t('astryx.contactSupport')}：${contactInfo}`}
                    onClick={() => void handleCopyContact()}
                  />
                )}
              </HStack>
            </VStack>
          </Card>
        </VStack>
      </div>
    </div>
  )
}
