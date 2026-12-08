import { Card } from '@astryxdesign/core/Card'
import { Divider } from '@astryxdesign/core/Divider'
import { Grid } from '@astryxdesign/core/Grid'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { HStack, VStack } from '@astryxdesign/core/Stack'
import { Page } from '~/components/common/Page'
import { useI18n } from '~/i18n'

const COL_WIDTHS = ['18%', '14%', '16%', '12%', '12%', '14%', '10%']

/**
 * In-place table skeleton matching Astryx Table header + compact/default data rows,
 * used both inside route skeletons and inside pages while initial table rows are loading.
 */
export function TableRowsSkeleton({
  columns = 6,
  rows = 9,
  padded = true,
  hasProgressRole = true,
}: {
  columns?: number
  rows?: number
  padded?: boolean
  hasProgressRole?: boolean
}) {
  const widths = Array.from({ length: columns }, (_, i) => COL_WIDTHS[i % COL_WIDTHS.length])
  return (
    <div
      className={padded ? 'table-skeleton table-skeleton--padded' : 'table-skeleton'}
      role={hasProgressRole ? 'progressbar' : undefined}
      aria-label={hasProgressRole ? 'Loading' : undefined}
      aria-busy="true"
    >
      <div className="table-skeleton__head">
        {widths.map((w, idx) => (
          <Skeleton key={idx} width={w} height={13} radius={1} index={idx} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="table-skeleton__row">
          {widths.map((w, c) => (
            <Skeleton
              key={c}
              width={c === 0 ? '22%' : w}
              height={14}
              radius={1}
              index={(r + c) % 8}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

/** In-place skeleton for AdminDistributionCard while initial distribution stats load. */
export function DistributionRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <VStack gap={2} role="progressbar" aria-label="Loading" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <VStack key={i} gap={1}>
          <HStack hAlign="between" vAlign="center">
            <Skeleton width="38%" height={13} radius={1} index={i} />
            <Skeleton width="22%" height={13} radius={1} index={i + 1} />
          </HStack>
          <Skeleton width="100%" height={4} radius="rounded" index={i + 2} />
        </VStack>
      ))}
    </VStack>
  )
}

function StatCardsRowSkeleton({ count = 4, startIndex = 0 }: { count?: number; startIndex?: number }) {
  return (
    <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={4}>
      {Array.from({ length: count }, (_, i) => (
        <Card key={i}>
          <VStack gap={2}>
            <Skeleton width="44%" height={14} radius={1} index={startIndex + i} />
            <Skeleton width="66%" height={28} radius={2} index={startIndex + i + 1} />
            <Skeleton width="52%" height={12} radius={1} index={startIndex + i + 2} />
          </VStack>
        </Card>
      ))}
    </Grid>
  )
}

/** Exact body skeleton for /dashboard (User Dashboard). */
export function UserDashboardBodySkeleton() {
  return (
    <VStack gap={4} role="progressbar" aria-label="Loading" aria-busy="true">
      <div className="stat-grid">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="dashboard-skeleton-card">
            <Skeleton width="42%" height={14} radius={1} index={i} />
            <Skeleton width="68%" height={28} radius={2} index={i + 1} />
            <Skeleton width="55%" height={12} radius={1} index={i + 2} />
          </div>
        ))}
      </div>
      <Card padding={3}>
        <HStack gap={3} vAlign="center">
          <Skeleton width={240} height={32} radius={2} index={2} />
          <Skeleton width={120} height={32} radius={2} index={3} />
        </HStack>
      </Card>
      <div className="two-col">
        <div className="dashboard-skeleton-card">
          <Skeleton width="35%" height={16} radius={1} index={4} />
          <Skeleton width="100%" height={220} radius={2} index={5} />
        </div>
        <div className="dashboard-skeleton-card">
          <Skeleton width="35%" height={16} radius={1} index={6} />
          <Skeleton width="100%" height={220} radius={2} index={7} />
        </div>
      </div>
      <Grid columns={{ minWidth: 360, max: 2, repeat: 'fit' }} gap={4}>
        <div className="dashboard-skeleton-card">
          <Skeleton width="30%" height={16} radius={1} index={8} />
          <Skeleton width="100%" height={160} radius={2} index={9} />
        </div>
        <div className="dashboard-skeleton-card">
          <Skeleton width="30%" height={16} radius={1} index={10} />
          <Skeleton width="100%" height={160} radius={2} index={11} />
        </div>
      </Grid>
    </VStack>
  )
}

/** Exact body skeleton for /admin/dashboard (2x4 KPIs + QuickActions + Range card + 2 Trend charts + Distribution). */
export function AdminDashboardBodySkeleton() {
  return (
    <VStack gap={6} role="progressbar" aria-label="Loading" aria-busy="true">
      <VStack gap={4}>
        <StatCardsRowSkeleton count={4} startIndex={0} />
        <StatCardsRowSkeleton count={4} startIndex={2} />
      </VStack>
      <VStack gap={3}>
        <Skeleton width={110} height={18} radius={1} index={3} />
        <Grid columns={{ minWidth: 280, repeat: 'fill' }} gap={4}>
          {[0, 1, 2, 3].map((i) => (
            <Card key={i} padding={4}>
              <HStack gap={3} vAlign="center">
                <Skeleton width={36} height={36} radius={2} index={i} />
                <VStack gap={1.5} width="100%">
                  <Skeleton width="50%" height={15} radius={1} index={i + 1} />
                  <Skeleton width="78%" height={12} radius={1} index={i + 2} />
                </VStack>
              </HStack>
            </Card>
          ))}
        </Grid>
      </VStack>
      <Divider />
      <Card padding={4}>
        <HStack gap={4} vAlign="center">
          <Skeleton width={260} height={32} radius={2} index={4} />
          <Skeleton width={120} height={32} radius={2} index={5} />
        </HStack>
      </Card>
      <Grid columns={{ minWidth: 480, repeat: 'fit' }} gap={4}>
        <Card>
          <VStack gap={4}>
            <Skeleton width={160} height={18} radius={1} index={5} />
            <Skeleton width="100%" height={240} radius={2} index={6} />
          </VStack>
        </Card>
        <Card>
          <VStack gap={4}>
            <Skeleton width={160} height={18} radius={1} index={6} />
            <Skeleton width="100%" height={240} radius={2} index={7} />
          </VStack>
        </Card>
      </Grid>
    </VStack>
  )
}

/** Exact body skeleton for /admin/settings (10-item Tab bar + Settings form card). */
export function AdminSettingsBodySkeleton() {
  return (
    <VStack gap={6} hAlign="stretch" role="progressbar" aria-label="Loading" aria-busy="true">
      <HStack gap={3} wrap="wrap" style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 10 }}>
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} width={84} height={28} radius={2} index={i} />
        ))}
      </HStack>
      <Card padding={6}>
        <VStack gap={5} hAlign="stretch">
          <Skeleton width={180} height={20} radius={1} index={1} />
          <Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
            {Array.from({ length: 6 }, (_, i) => (
              <VStack key={i} gap={1.5}>
                <Skeleton width={110} height={13} radius={1} index={i} />
                <Skeleton width="100%" height={34} radius={2} index={i + 1} />
              </VStack>
            ))}
          </Grid>
          <HStack hAlign="end">
            <Skeleton width={96} height={34} radius={2} index={6} />
          </HStack>
        </VStack>
      </Card>
    </VStack>
  )
}

/** Exact body skeleton for /purchase (Segmented switcher + 3-col Plan/Amount cards + Payment method card). */
export function PurchaseBodySkeleton() {
  return (
    <VStack gap={6} hAlign="stretch" role="progressbar" aria-label="Loading" aria-busy="true">
      <Card padding={2}>
        <Skeleton width="100%" height={34} radius={2} index={0} />
      </Card>
      <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
        {[0, 1, 2].map((i) => (
          <Card key={i} padding={5}>
            <VStack gap={3}>
              <Skeleton width="45%" height={16} radius={1} index={i} />
              <Skeleton width="60%" height={30} radius={2} index={i + 1} />
              <Skeleton width="85%" height={13} radius={1} index={i + 2} />
            </VStack>
          </Card>
        ))}
      </Grid>
      <Card padding={5}>
        <VStack gap={4}>
          <Skeleton width={140} height={16} radius={1} index={3} />
          <HStack gap={3} wrap="wrap">
            <Skeleton width={140} height={40} radius={2} index={4} />
            <Skeleton width={140} height={40} radius={2} index={5} />
          </HStack>
          <Skeleton width={160} height={38} radius={2} index={6} />
        </VStack>
      </Card>
    </VStack>
  )
}

/** Exact body skeleton for /subscriptions (2-col large subscription cards). */
export function SubscriptionsGridSkeleton() {
  return (
    <Grid columns={{ minWidth: 420, max: 2 }} gap={6} role="progressbar" aria-label="Loading" aria-busy="true">
      {[0, 1].map((i) => (
        <Card key={i} padding={5}>
          <VStack gap={4}>
            <HStack hAlign="between" vAlign="center">
              <Skeleton width="42%" height={18} radius={1} index={i} />
              <Skeleton width={68} height={22} radius="rounded" index={i + 1} />
            </HStack>
            <VStack gap={2}>
              <Skeleton width="100%" height={8} radius="rounded" index={i + 2} />
              <Skeleton width="72%" height={12} radius={1} index={i + 3} />
            </VStack>
            <VStack gap={2}>
              <Skeleton width="100%" height={8} radius="rounded" index={i + 3} />
              <Skeleton width="58%" height={12} radius={1} index={i + 4} />
            </VStack>
          </VStack>
        </Card>
      ))}
    </Grid>
  )
}

/** Exact body skeleton for /affiliate (4 StatCards + Invite Link Card + Table Card). */
export function AffiliateBodySkeleton() {
  return (
    <VStack gap={4} hAlign="stretch" role="progressbar" aria-label="Loading" aria-busy="true">
      <StatCardsRowSkeleton count={4} startIndex={0} />
      <Card padding={5}>
        <VStack gap={3}>
          <Skeleton width={150} height={18} radius={1} index={2} />
          <Skeleton width="100%" height={36} radius={2} index={3} />
        </VStack>
      </Card>
      <Card padding={0}>
        <TableRowsSkeleton columns={4} rows={5}  hasProgressRole={false} />
      </Card>
    </VStack>
  )
}

/** Exact body skeleton for /monitor & /admin/channels/monitor (Probe cards grid). */
export function ProbeGridSkeleton() {
  return (
    <Grid columns={{ minWidth: 320, max: 3 }} gap={4} role="progressbar" aria-label="Loading" aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <Card key={i} padding={4}>
          <VStack gap={3}>
            <HStack hAlign="between" vAlign="center">
              <Skeleton width="48%" height={16} radius={1} index={i} />
              <Skeleton width={64} height={22} radius="rounded" index={i + 1} />
            </HStack>
            <Skeleton width="100%" height={28} radius={1} index={i + 2} />
            <HStack hAlign="between">
              <Skeleton width="30%" height={12} radius={1} index={i + 3} />
              <Skeleton width="26%" height={12} radius={1} index={i + 4} />
            </HStack>
          </VStack>
        </Card>
      ))}
    </Grid>
  )
}

function UsageBodySkeleton({ isAdmin }: { isAdmin: boolean }) {
  return (
    <VStack gap={4} role="progressbar" aria-label="Loading" aria-busy="true">
      <StatCardsRowSkeleton count={4} startIndex={0} />
      <Card padding={3}>
        <HStack gap={3} vAlign="center" wrap="wrap">
          <Skeleton width={240} height={32} radius={2} index={1} />
          <Skeleton width={110} height={32} radius={2} index={2} />
        </HStack>
      </Card>
      <Grid columns={{ minWidth: 420, max: 2, repeat: 'fit' }} gap={4}>
        {Array.from({ length: isAdmin ? 4 : 2 }, (_, i) => (
          <Card key={i} padding={4}>
            <VStack gap={3}>
              <Skeleton width="38%" height={16} radius={1} index={i} />
              <Skeleton width="100%" height={180} radius={2} index={i + 1} />
            </VStack>
          </Card>
        ))}
      </Grid>
      <Card>
        <VStack gap={4}>
          <Grid columns={{ minWidth: 190 }} gap={3}>
            {Array.from({ length: isAdmin ? 8 : 5 }, (_, i) => (
              <VStack key={i} gap={1}>
                <Skeleton width={64} height={13} radius={1} index={i} />
                <Skeleton width="100%" height={32} radius={2} index={i + 1} />
              </VStack>
            ))}
          </Grid>
          <TableRowsSkeleton columns={isAdmin ? 7 : 6} rows={8} padded={false}  hasProgressRole={false} />
        </VStack>
      </Card>
    </VStack>
  )
}

function FilterAndTableSkeleton({
  filterFields = 4,
  hasBulkBar = false,
  combinedCard = false,
  columns = 6,
}: {
  filterFields?: number
  hasBulkBar?: boolean
  combinedCard?: boolean
  columns?: number
}) {
  const filterGrid = (
    <Grid columns={{ minWidth: 180 }} gap={3}>
      {Array.from({ length: filterFields }, (_, i) => (
        <VStack key={i} gap={1}>
          <Skeleton width={68} height={13} radius={1} index={i} />
          <Skeleton width="100%" height={32} radius={2} index={i + 1} />
        </VStack>
      ))}
    </Grid>
  )

  if (combinedCard) {
    return (
      <Card>
        <VStack gap={4} role="progressbar" aria-label="Loading" aria-busy="true">
          {filterGrid}
          <TableRowsSkeleton columns={columns} rows={9} padded={false}  hasProgressRole={false} />
        </VStack>
      </Card>
    )
  }

  return (
    <VStack gap={4} role="progressbar" aria-label="Loading" aria-busy="true">
      <Card padding={4}>{filterGrid}</Card>
      {hasBulkBar && (
        <Card padding={3}>
          <HStack hAlign="between" vAlign="center">
            <Skeleton width={130} height={16} radius={1} index={2} />
            <HStack gap={2}>
              <Skeleton width={110} height={30} radius={2} index={3} />
              <Skeleton width={96} height={30} radius={2} index={4} />
            </HStack>
          </HStack>
        </Card>
      )}
      <Card padding={0}>
        <TableRowsSkeleton columns={columns} rows={9}  hasProgressRole={false} />
      </Card>
    </VStack>
  )
}

function RedeemBodySkeleton() {
  return (
    <HStack hAlign="center" role="progressbar" aria-label="Loading" aria-busy="true">
      <VStack gap={4} width="100%" maxWidth={672}>
        <Grid columns={{ minWidth: 220, max: 2 }} gap={4}>
          <Card padding={4}>
            <VStack gap={2}>
              <Skeleton width="40%" height={13} radius={1} index={0} />
              <Skeleton width="58%" height={26} radius={2} index={1} />
            </VStack>
          </Card>
          <Card padding={4}>
            <VStack gap={2}>
              <Skeleton width="40%" height={13} radius={1} index={1} />
              <Skeleton width="50%" height={26} radius={2} index={2} />
            </VStack>
          </Card>
        </Grid>
        <Card padding={5}>
          <VStack gap={3}>
            <Skeleton width={120} height={16} radius={1} index={2} />
            <Skeleton width="100%" height={36} radius={2} index={3} />
            <Skeleton width="100%" height={36} radius={2} index={4} />
          </VStack>
        </Card>
        <Card padding={5}>
          <TableRowsSkeleton columns={4} rows={5} padded={false}  hasProgressRole={false} />
        </Card>
      </VStack>
    </HStack>
  )
}

function ProfileBodySkeleton() {
  return (
    <VStack gap={5} role="progressbar" aria-label="Loading" aria-busy="true">
      {[3, 3, 2].map((fields, idx) => (
        <Card key={idx} padding={6}>
          <VStack gap={4}>
            <Skeleton width={160} height={18} radius={1} index={idx} />
            {Array.from({ length: fields }, (_, f) => (
              <VStack key={f} gap={1.5}>
                <Skeleton width={96} height={13} radius={1} index={f} />
                <Skeleton width="100%" height={34} radius={2} index={f + 1} />
              </VStack>
            ))}
          </VStack>
        </Card>
      ))}
    </VStack>
  )
}

function OpsBodySkeleton() {
  return (
    <VStack gap={4} role="progressbar" aria-label="Loading" aria-busy="true">
      <StatCardsRowSkeleton count={4} startIndex={0} />
      <Grid columns={{ minWidth: 420, max: 2 }} gap={4}>
        <Card padding={4}>
          <VStack gap={3}>
            <Skeleton width={150} height={16} radius={1} index={2} />
            <Skeleton width="100%" height={210} radius={2} index={3} />
          </VStack>
        </Card>
        <Card padding={4}>
          <VStack gap={3}>
            <Skeleton width={150} height={16} radius={1} index={4} />
            <Skeleton width="100%" height={210} radius={2} index={5} />
          </VStack>
        </Card>
      </Grid>
      <Card padding={0}>
        <TableRowsSkeleton columns={6} rows={7}  hasProgressRole={false} />
      </Card>
    </VStack>
  )
}

/**
 * Route-specific Suspense skeleton wrapped in the exact `<Page>` header shell so that
 * header title, divider line, and content cards align 1:1 with the mounted page.
 */
export function RoutePageSkeleton({ path, titleKey }: { path: string; titleKey?: string }) {
  const { t } = useI18n()
  const title = titleKey ? t(titleKey) : ''

  let body
  if (path === '/dashboard') {
    body = <UserDashboardBodySkeleton />
  } else if (path === '/admin/dashboard' || path === '/admin') {
    body = <AdminDashboardBodySkeleton />
  } else if (path === '/admin/usage') {
    body = <UsageBodySkeleton isAdmin />
  } else if (path === '/usage') {
    body = <UsageBodySkeleton isAdmin={false} />
  } else if (path === '/admin/settings') {
    body = <AdminSettingsBodySkeleton />
  } else if (path === '/admin/ops') {
    body = <OpsBodySkeleton />
  } else if (path === '/admin/accounts') {
    body = <FilterAndTableSkeleton filterFields={5} hasBulkBar columns={7} />
  } else if (path === '/keys') {
    body = <FilterAndTableSkeleton filterFields={2} hasBulkBar columns={6} />
  } else if (path === '/purchase') {
    body = <PurchaseBodySkeleton />
  } else if (path === '/subscriptions') {
    body = <SubscriptionsGridSkeleton />
  } else if (path === '/redeem') {
    body = <RedeemBodySkeleton />
  } else if (path === '/affiliate') {
    body = <AffiliateBodySkeleton />
  } else if (path === '/profile' || path === '/settings/mcp') {
    body = <ProfileBodySkeleton />
  } else if (path === '/monitor' || path === '/admin/channels/monitor' || path === '/admin/channel-monitor') {
    body = <ProbeGridSkeleton />
  } else if (path === '/orders' || path === '/admin/orders' || path.startsWith('/admin/audit-log')) {
    body = <FilterAndTableSkeleton filterFields={4} combinedCard columns={6} />
  } else {
    body = <FilterAndTableSkeleton filterFields={4} columns={6} />
  }

  return <Page title={title}>{body}</Page>
}
