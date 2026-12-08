import { toAppPath } from '@/utils/appPath'
import { useEffect, useState } from 'react'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Layout, LayoutContent } from '@astryxdesign/core/Layout'
import { VStack, HStack, StackItem } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'
import { Badge } from '@astryxdesign/core/Badge'
import { Selector } from '@astryxdesign/core/Selector'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { Table, pixel, type TableColumn } from '@astryxdesign/core/Table'
import {
  MinusIcon as Minus,
  PlusIcon as Plus,
  ReceiptPercentIcon,
} from '@heroicons/react/24/outline'
import { Card } from '@astryxdesign/core/Card'
import { Spinner } from '@astryxdesign/core/Spinner'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Center } from '@astryxdesign/core/Center'
import { useI18n } from '~/i18n'
import { toast } from '~/lib/toast'
import { adminAPI } from '@/api/admin'
import type { AdminUser } from '@/types'
import { formatDateTime } from '@/utils/format'

interface UserBalanceHistoryDialogProps {
  isOpen: boolean
  user: AdminUser | null
  onClose: () => void
  /** Hides the deposit / withdraw controls when a strict read-only view is desired. */
  hideActions?: boolean
  /** Optional counter to force reloading history after a balance update. */
  refreshTrigger?: number
  onDeposit?: () => void
  onWithdraw?: () => void
}

interface BalanceHistoryRow {
  __id: string
  id: number
  code: string
  type: string
  value: number
  status: string
  created_at: string
  notes?: string
  [key: string]: any
}

export function UserBalanceHistoryDialog({
  isOpen,
  user,
  onClose,
  hideActions = false,
  refreshTrigger = 0,
  onDeposit,
  onWithdraw,
}: UserBalanceHistoryDialogProps) {
  const { t } = useI18n()
  const [historyItems, setHistoryItems] = useState<BalanceHistoryRow[]>([])
  const [loading, setLoading] = useState(false)
  const [typeFilter, setTypeFilter] = useState('')
  const [totalRecharged, setTotalRecharged] = useState(0)

  useEffect(() => {
    if (!isOpen || !user) return
    void loadHistory()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, user?.id, user?.balance, typeFilter, refreshTrigger])

  const loadHistory = async () => {
    if (!user) return
    setLoading(true)
    try {
      const response = await adminAPI.users.getUserBalanceHistory(user.id, 1, 100, typeFilter || undefined)
      setHistoryItems(
        (response.items || []).map((item) => ({
          __id: String(item.id),
          id: item.id,
          code: item.code,
          type: item.type,
          value: item.value,
          status: item.status,
          created_at: item.created_at,
          notes: item.notes,
        }))
      )
      setTotalRecharged(response.total_recharged || 0)
    } catch {
      toast.error(t('admin.users.failedToLoad'))
    } finally {
      setLoading(false)
    }
  }

  const typeOptions = [
    { value: '', label: t('admin.users.allTypes') },
    { value: 'balance', label: t('admin.users.typeBalance') },
    { value: 'affiliate_balance', label: t('admin.users.typeAffiliateBalance') },
    { value: 'admin_balance', label: t('admin.users.typeAdminBalance') },
  ]

  const typeLabel = (type: string) =>
    typeOptions.find((option) => option.value === type)?.label ?? type

  const statusLabel = (status: string) => {
    switch (status) {
      case 'used':
        return t('admin.users.balanceStatusUsed')
      case 'unused':
        return t('admin.users.balanceStatusUnused')
      case 'expired':
        return t('admin.users.balanceStatusExpired')
      default:
        return status
    }
  }

  const columns: TableColumn<BalanceHistoryRow>[] = [
    {
      key: 'code',
      header: t('admin.users.code'),
      width: pixel(140),
      renderCell: (row) => <Text type="code" size="sm">{row.code}</Text>,
    },
    {
      key: 'type',
      header: t('admin.users.type'),
      width: pixel(130),
      renderCell: (row) => <Badge label={typeLabel(row.type)} variant="neutral" />,
    },
    {
      key: 'value',
      header: t('admin.users.amount'),
      width: pixel(100),
      renderCell: (row) => {
        const isPositive = row.value > 0
        return (
          <Text weight="medium">
            {isPositive ? '+' : ''}{row.value.toFixed(2)}
          </Text>
        )
      },
    },
    {
      key: 'status',
      header: t('admin.users.columns.status'),
      width: pixel(100),
      renderCell: (row) => <Badge label={statusLabel(row.status)} variant="neutral" />,
    },
    {
      key: 'created_at',
      header: t('admin.users.columns.created'),
      width: pixel(160),
      renderCell: (row) => <Text color="secondary">{formatDateTime(row.created_at)}</Text>,
    },
  ]

  const ordersHref = user?.email
    ? toAppPath(`/admin/orders?keyword=${encodeURIComponent(user.email)}`)
    : undefined

  return (
    <Dialog isOpen={isOpen} onOpenChange={(open) => !open && onClose()} width={900}>
      <Layout
        header={
          <DialogHeader
            title={`${t('admin.users.balanceHistoryTitle')} - ${user?.email || ''}`}
            onOpenChange={(open) => !open && onClose()}
          />
        }
        content={
          <LayoutContent>
            <VStack gap={4} hAlign="stretch">
              <HStack gap={3} vAlign="center" hAlign="between" wrap="wrap">
                <HStack gap={3} vAlign="center" wrap="wrap">
                  <Text type="supporting" weight="medium">
                    {t('admin.users.currentBalance')}: ${user?.balance.toFixed(2) || '0.00'}
                  </Text>
                  <Text type="supporting" weight="medium" color="secondary">
                    {t('admin.users.totalRecharged')}: ${totalRecharged.toFixed(2)}
                  </Text>
                </HStack>
                {!hideActions && (
                  <HStack gap={2} vAlign="center" wrap="wrap">
                    {onDeposit && (
                      <Button
                        label={t('admin.users.deposit')}
                        variant="primary"
                        size="sm"
                        icon={<Icon icon={Plus} size="sm" color="inherit" />}
                        onClick={onDeposit}
                      />
                    )}
                    {onWithdraw && (
                      <Button
                        label={t('admin.users.withdraw')}
                        variant="secondary"
                        size="sm"
                        icon={<Icon icon={Minus} size="sm" />}
                        onClick={onWithdraw}
                      />
                    )}
                    {ordersHref && (
                      <Button
                        label={t('astryx.viewRechargeOrders')}
                        tooltip={t('astryx.viewRechargeOrdersTooltip')}
                        variant="secondary"
                        size="sm"
                        icon={<Icon icon={ReceiptPercentIcon} size="sm" />}
                        href={ordersHref}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    )}
                  </HStack>
                )}
              </HStack>

              <HStack gap={3} vAlign="end">
                <StackItem size="fill">
                  <Selector
                    label={t('admin.users.type')}
                    value={typeFilter}
                    onChange={setTypeFilter}
                    options={typeOptions}
                  />
                </StackItem>
              </HStack>

              {loading ? (
                <Center minHeight={400}>
                  <Spinner />
                </Center>
              ) : historyItems.length === 0 ? (
                <Center minHeight={400}>
                  <EmptyState
                    title={t('admin.users.noBalanceHistory')}
                  />
                </Center>
              ) : (
                <Card padding={0}>
                  <Table
                    data={historyItems}
                    columns={columns}
                    idKey="__id"
                    density="compact"
                    dividers="rows"
                  />
                </Card>
              )}
            </VStack>
          </LayoutContent>
        }
      />
    </Dialog>
  )
}
