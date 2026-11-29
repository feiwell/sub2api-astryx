import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Card } from '@astryxdesign/core/Card'
import { Text } from '@astryxdesign/core/Text'
import { Button } from '@astryxdesign/core/Button'
import { Badge } from '@astryxdesign/core/Badge'
import {
  Table,
  proportional,
  pixel,
  useTableStickyColumns,
  useTablePagination,
  useTableSortable,
  type TableSortState,
  type TableColumn,
} from '@astryxdesign/core/Table'
import { HStack, VStack } from '@astryxdesign/core/Stack'
import { TextInput } from '@astryxdesign/core/TextInput'
import { Selector } from '@astryxdesign/core/Selector'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Layout, LayoutContent, LayoutFooter } from '@astryxdesign/core/Layout'
import { Spinner } from '@astryxdesign/core/Spinner'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { Grid } from '@astryxdesign/core/Grid'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { ColumnPicker, useHiddenColumns } from '~/components/usage/ColumnPicker'
import { listPlatforms } from '@/constants/platformCatalog'
import { GroupExtraFields, GroupTranslations } from './groups/GroupExtraFields'
import { groupFieldProblem, changeGroupPlatform, normalizeGroupFields } from './groups/groupFields'
import { MoreMenu } from '@astryxdesign/core/MoreMenu'
import type { DropdownMenuOption } from '@astryxdesign/core/DropdownMenu'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import {
  MagnifyingGlassIcon,
  PlusIcon,
  ArrowPathIcon,
  ArrowsUpDownIcon,
  PencilSquareIcon,
  TrashIcon,
  DocumentDuplicateIcon,
} from '@heroicons/react/24/outline'
import { adminAPI } from '~/lib/api/admin'
import type { AdminGroup, CreateGroupRequest, GroupPlatform, UpdateGroupRequest } from '@/types'
import { extractApiErrorMessage } from '@/utils/apiError'
import { Page } from '~/components/common/Page'
import { useI18n } from '~/i18n'
import { toast } from '~/lib/toast'
import { useAuthStore, selectIsSimpleMode } from '~/stores/auth'
import { CompositeRoutesDialog } from './groups/CompositeRoutesDialog'
import { GroupRateMultipliersDialog } from './groups/GroupRateMultipliersDialog'
import { LoadingOverlay } from '~/components/common/LoadingOverlay'
import { GroupRPMOverridesDialog } from './groups/GroupRPMOverridesDialog'
import { GroupSortOrderDialog } from './groups/GroupSortOrderDialog'
import { GroupModelAllowlistSection, GroupModelPricingSection, GroupRoutingSection } from './groups/GroupEditorSections'
import {
  buildFallbackGroupOptions,
  buildGroupEditorPayload,
  buildInvalidRequestFallbackOptions,
  convertApiFormatToRoutingRules,
  createGroupEditorState,
  groupEditorStateForPlatform,
  groupEditorStateFromGroup,
  useGroupEditorState,
  validateGroupEditorState,
} from './groups/groupEditorState'

const PINNED_ACTIONS = { endKeys: ['actions'] }
const NO_PINNED_COLUMNS = {}

interface GroupRow extends AdminGroup, Record<string, unknown> {
  __id: string
}

export function AdminGroupsPage() {
  const { t } = useI18n()
  const isSimpleMode = useAuthStore(selectIsSimpleMode)
  const hasRoomToPin = useMediaQuery('(min-width: 768px)', true)
  const pinned = useTableStickyColumns<GroupRow>(hasRoomToPin ? PINNED_ACTIONS : NO_PINNED_COLUMNS)

  const [groups, setGroups] = useState<AdminGroup[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [platformFilter, setPlatformFilter] = useState<string>('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')
  const [exclusiveFilter, setExclusiveFilter] = useState('')
  const [sort, setSort] = useState<TableSortState>([])
  const sortPlugin = useTableSortable<GroupRow>({
    sort,
    onSortChange: (next) => {
      setSort(next)
      setPage(1)
    },
  })
  const pagination = useTablePagination<GroupRow>({
    page,
    onPageChange: setPage,
    totalItems: total,
    pageSize,
    pageSizeOptions: [10, 20, 50, 100],
    onPageSizeChange: (n) => {
      setPageSize(n)
      setPage(1)
    },
  })
  const [hidden, setHidden] = useHiddenColumns('group-hidden-columns', ['id'])
  const request = useRef(0)
  const editRequest = useRef(0)
  const originalEditor = useRef<ReturnType<typeof buildGroupEditorPayload> | null>(null)
  const [groupChoices, setGroupChoices] = useState<AdminGroup[]>([])

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showSortDialog, setShowSortDialog] = useState(false)
  const [editingGroup, setEditingGroup] = useState<AdminGroup | null>(null)
  const [deletingGroup, setDeletingGroup] = useState<AdminGroup | null>(null)
  const [compositeRoutesGroup, setCompositeRoutesGroup] = useState<AdminGroup | null>(null)
  const [rateMultipliersGroup, setRateMultipliersGroup] = useState<AdminGroup | null>(null)
  const [rpmOverridesGroup, setRpmOverridesGroup] = useState<AdminGroup | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Model pricing / allowlist / routing sections of both forms (gap 47)
  const createEditor = useGroupEditorState('create')
  const editEditor = useGroupEditorState('edit')

  const [createForm, setCreateForm] = useState<CreateGroupRequest>({
    name: '',
    description: '',
    platform: 'anthropic',
    rate_multiplier: 1.0,
    is_exclusive: false,
    subscription_type: 'standard',
    long_context_pricing_enabled: true,
  })

  const [editForm, setEditForm] = useState<UpdateGroupRequest>({})

  type UsageRow = Awaited<ReturnType<typeof adminAPI.groups.getUsageSummary>>[number]
  type CapacityRow = Awaited<ReturnType<typeof adminAPI.groups.getCapacitySummary>>[number]
  const [usage, setUsage] = useState<Record<number, UsageRow>>({})
  const [capacity, setCapacity] = useState<Record<number, CapacityRow>>({})
  const loadChoices = async () => {
    try {
      setGroupChoices(await adminAPI.groups.getAllIncludingInactive())
    } catch {
      setGroupChoices(groups)
    }
  }
  const loadGroups = useCallback(async () => {
    const seq = ++request.current
    setLoading(true)
    try {
      const filters: NonNullable<Parameters<typeof adminAPI.groups.list>[2]> = {
        sort_by: sort[0]?.sortKey ?? 'sort_order',
        sort_order: sort[0]?.direction === 'descending' ? 'desc' : 'asc',
      }
      if (statusFilter) filters.status = statusFilter as 'active' | 'inactive'
      if (!isSimpleMode && exclusiveFilter) filters.is_exclusive = exclusiveFilter === 'true'
      if (searchQuery) filters.search = searchQuery
      if (platformFilter) filters.platform = platformFilter as GroupPlatform

      const response = await adminAPI.groups.list(page, pageSize, filters)
      if (seq !== request.current) return
      setTotal(response.total ?? response.items.length)
      const last = Math.max(1, Math.ceil((response.total ?? response.items.length) / pageSize))
      if (page > last) {
        setPage(last)
        return
      }
      setGroups(response.items)
      if (!isSimpleMode) {
        const summaries = async <T extends { group_id: number }>(
          fetch: () => Promise<T[]>,
          set: (r: Record<number, T>) => void,
        ) => {
          try {
            const rows = await fetch()
            if (request.current === seq) set(Object.fromEntries(rows.map((r) => [r.group_id, r])))
          } catch {
            if (request.current === seq) set({})
          }
        }
        void summaries(adminAPI.groups.getCapacitySummary, setCapacity)
        void summaries(adminAPI.groups.getUsageSummary, setUsage)
      }
    } catch (error: any) {
      if (seq === request.current) toast.error(error.message || t('admin.groups.failedToLoad'))
    } finally {
      if (seq === request.current) setLoading(false)
    }
  }, [page, pageSize, searchQuery, platformFilter, statusFilter, exclusiveFilter, sort, isSimpleMode, t])

  useEffect(() => {
    void loadGroups()
    return () => {
      request.current++
    }
  }, [loadGroups])

  const openCreateModal = () => {
    setCreateForm({
      name: '',
      description: '',
      platform: 'anthropic',
      rate_multiplier: 1.0,
      is_exclusive: false,
      subscription_type: 'standard',
      long_context_pricing_enabled: true,
    })
    createEditor.setState(createGroupEditorState())
    editRequest.current++
    setShowCreateModal(true)
    if (!isSimpleMode) void loadChoices()
    // Simple mode submits name/description/platform only, so no candidates needed
    if (!isSimpleMode) void createEditor.loadAllowlistCandidates(0, 'anthropic')
  }

  const handleCreate = async () => {
    if (!createForm.name.trim()) {
      toast.error(t('admin.groups.nameRequired'))
      return
    }
    const platform = createForm.platform || 'anthropic'
    if (!isSimpleMode) {
      const problem = groupFieldProblem(createForm, platform)
      const error = problem ? t(problem) : validateGroupEditorState(createEditor.state, t)
      if (error) {
        toast.error(error)
        return
      }
    }

    setSubmitting(true)
    try {
      const payload: CreateGroupRequest = isSimpleMode
        ? {
            name: createForm.name,
            description: createForm.description,
            i18n: createForm.i18n,
            platform: createForm.platform,
          }
        : {
            ...normalizeGroupFields(createForm, false),
            ...buildGroupEditorPayload(createEditor.state, platform, 'create'),
          }
      await adminAPI.groups.create(payload)
      toast.success(t('admin.groups.groupCreated'))
      setShowCreateModal(false)
      setCreateForm({
        name: '',
        description: '',
        platform: 'anthropic',
        rate_multiplier: 1.0,
        is_exclusive: false,
        subscription_type: 'standard',
        long_context_pricing_enabled: true,
      })
      createEditor.reset()
      loadGroups()
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('admin.groups.failedToCreate')))
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async () => {
    if (!editingGroup) return
    if (!editForm.name?.trim()) {
      toast.error(t('admin.groups.nameRequired'))
      return
    }
    const platform = editingGroup.platform
    if (!isSimpleMode) {
      const problem = groupFieldProblem({ ...editingGroup, ...editForm }, platform)
      const error = problem ? t(problem) : validateGroupEditorState(editEditor.state, t)
      if (error) {
        toast.error(error)
        return
      }
    }

    setSubmitting(true)
    try {
      // Only send changed editor sections. Reading an older UI representation of a
      // price or routing record must not overwrite extended metadata on a rename.
      const editorFields = buildGroupEditorPayload(editEditor.state, platform, 'edit')
      const editorPatch = Object.fromEntries(
        Object.entries(editorFields).filter(
          ([key, value]) =>
            JSON.stringify(value) !== JSON.stringify(originalEditor.current?.[key as keyof typeof editorFields]),
        ),
      )
      const payload: UpdateGroupRequest = isSimpleMode
        ? { name: editForm.name, description: editForm.description, i18n: editForm.i18n }
        : { ...normalizeGroupFields(editForm, true), ...editorPatch }
      await adminAPI.groups.update(editingGroup.id, payload)
      toast.success(t('admin.groups.groupUpdated'))
      setShowEditModal(false)
      setEditingGroup(null)
      setEditForm({})
      editEditor.reset()
      loadGroups()
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('admin.groups.failedToUpdate')))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingGroup) return

    setSubmitting(true)
    try {
      await adminAPI.groups.delete(deletingGroup.id)
      toast.success(t('admin.groups.groupDeleted'))
      setShowDeleteDialog(false)
      setDeletingGroup(null)
      loadGroups()
    } catch (error: any) {
      toast.error(error.message || t('admin.groups.failedToDelete'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDuplicate = async (group: AdminGroup) => {
    try {
      const duplicated = await adminAPI.groups.duplicate(group.id)
      toast.success(t('admin.groups.duplicateSuccess', { name: duplicated.name }))
      loadGroups()
    } catch (error: any) {
      toast.error(error.message || t('admin.groups.duplicateFailed'))
    }
  }

  const openEditModal = async (group: AdminGroup) => {
    const seq = ++editRequest.current
    try {
      group = await adminAPI.groups.getById(group.id)
      const rules = isSimpleMode ? [] : await convertApiFormatToRoutingRules(group.model_routing)
      if (seq !== editRequest.current) return
      const state = groupEditorStateFromGroup(group, rules)
      originalEditor.current = buildGroupEditorPayload(state, group.platform, 'edit')
      editEditor.setState(state)
    } catch (e) {
      if (seq === editRequest.current) toast.error(extractApiErrorMessage(e, t('admin.groups.failedToLoad')))
      return
    }
    setEditingGroup(group)
    setEditForm({
      name: group.name,
      description: group.description,
      rate_multiplier: group.rate_multiplier,
      is_exclusive: group.is_exclusive,
      status: group.status,
      subscription_type: group.subscription_type,
    })
    setShowEditModal(true)
    if (isSimpleMode) return
    void loadChoices()
    void editEditor.loadAllowlistCandidates(group.id, group.platform)
  }

  const openDeleteDialog = (group: AdminGroup) => {
    setDeletingGroup(group)
    setShowDeleteDialog(true)
  }

  // Switching the create platform resets the allowlist and reloads its candidates
  const changeCreatePlatform = (platform: GroupPlatform) => {
    setCreateForm((f) => ({ ...changeGroupPlatform(f, platform), name: f.name }))
    createEditor.setState((prev) => groupEditorStateForPlatform(prev, platform))
    if (!isSimpleMode) void createEditor.loadAllowlistCandidates(0, platform)
  }

  const noFallbackLabel = t('admin.groups.claudeCode.noFallback')
  const noInvalidRequestFallbackLabel = t('admin.groups.invalidRequestFallback.noFallback')
  const createFallbackOptions = useMemo(
    () => buildFallbackGroupOptions(groupChoices, noFallbackLabel),
    [groupChoices, noFallbackLabel],
  )
  const createInvalidRequestFallbackOptions = useMemo(
    () => buildInvalidRequestFallbackOptions(groupChoices, noInvalidRequestFallbackLabel),
    [groupChoices, noInvalidRequestFallbackLabel],
  )
  const editFallbackOptions = useMemo(
    () => buildFallbackGroupOptions(groupChoices, noFallbackLabel, editingGroup?.id),
    [groupChoices, noFallbackLabel, editingGroup?.id],
  )
  const editInvalidRequestFallbackOptions = useMemo(
    () => buildInvalidRequestFallbackOptions(groupChoices, noInvalidRequestFallbackLabel, editingGroup?.id),
    [groupChoices, noInvalidRequestFallbackLabel, editingGroup?.id],
  )

  const rows: GroupRow[] = groups.map((g) => ({ ...g, __id: String(g.id) }))

  const platformOptions = [
    ...listPlatforms().map((p) => ({ value: p.id, label: p.display_name })),
    { value: 'composite', label: t('admin.groups.platforms.composite') },
  ]
  const platformLabel = (id: string) => platformOptions.find((p) => p.value === id)?.label ?? id
  const statusOptions = [
    { value: 'active', label: t('common.active') },
    { value: 'inactive', label: t('common.inactive') },
  ]

  const columns: TableColumn<GroupRow>[] = [
    {
      key: 'id',
      header: t('admin.groups.columns.id'),
      width: pixel(80),
      renderCell: (group: GroupRow) => <Text type="supporting">#{group.id}</Text>,
    },
    {
      key: 'name',
      header: t('admin.groups.columns.name'),
      width: proportional(3),
      renderCell: (group: GroupRow) => (
        <Text type="body" weight="medium">
          {group.name}
        </Text>
      ),
    },
    {
      key: 'platform',
      header: t('admin.groups.columns.platform'),
      width: pixel(140),
      renderCell: (group: GroupRow) => <Badge label={platformLabel(group.platform)} />,
    },
    {
      key: 'rate_multiplier',
      header: t('admin.groups.columns.rateMultiplier'),
      width: pixel(100),
      renderCell: (group: GroupRow) => <Text type="body">{group.rate_multiplier.toFixed(2)}x</Text>,
    },
    {
      key: 'status',
      header: t('admin.groups.columns.status'),
      width: pixel(100),
      renderCell: (group: GroupRow) => (
        <Badge
          variant={group.status === 'active' ? 'success' : 'neutral'}
          label={group.status === 'active' ? t('common.active') : t('common.inactive')}
        />
      ),
    },
    {
      key: 'account_count',
      header: t('admin.groups.columns.accounts'),
      width: pixel(100),
      renderCell: (group: GroupRow) => (
        <VStack gap={1}>
          <Text type="body">
            {t('admin.groups.accountsTotal')} {group.account_count || 0}
          </Text>
          <Text type="supporting">
            {t('admin.groups.accountsAvailable')} {group.active_account_count || 0} ·{' '}
            {t('admin.groups.accountsRateLimited')} {group.rate_limited_account_count || 0}
          </Text>
        </VStack>
      ),
    },
    {
      key: 'billing_type',
      header: t('admin.groups.columns.billingType'),
      width: pixel(125),
      renderCell: (g) => (
        <VStack gap={1}>
          <Text type="body">{t(`admin.groups.subscription.${g.subscription_type || 'standard'}`)}</Text>
          {g.subscription_type === 'subscription' && (
            <>
              <Text type="supporting">
                {(['daily', 'weekly', 'monthly'] as const)
                  .flatMap((k, i) =>
                    g[`${k}_limit_usd`]
                      ? [
                          `$${g[`${k}_limit_usd`]} / ${t(['admin.groups.limitDay', 'admin.groups.limitWeek', 'admin.groups.limitMonth'][i])}`,
                        ]
                      : [],
                  )
                  .join(' · ') || t('admin.groups.subscription.noLimit')}
              </Text>
              {usage[g.id] && (
                <Text type="supporting">
                  {t('admin.groups.usageTotal')}: ${usage[g.id].total_cost.toFixed(2)}
                </Text>
              )}
            </>
          )}
        </VStack>
      ),
    },
    {
      key: 'is_exclusive',
      header: t('admin.groups.columns.type'),
      width: pixel(110),
      renderCell: (g) => t(g.is_exclusive ? 'admin.groups.exclusive' : 'admin.groups.nonExclusive'),
    },
    {
      key: 'usage',
      header: t('admin.groups.columns.usage'),
      width: pixel(160),
      renderCell: (g) => {
        const u = usage[g.id]
        return u ? (
          <VStack gap={1}>
            {(['today', 'yesterday', 'total'] as const).map((k, i) => (
              <Text key={k} type="supporting">
                {t(['admin.groups.usageToday', 'admin.groups.usageYesterday', 'admin.groups.usageTotal'][i])}: $
                {u[`${k}_cost`].toFixed(2)}
              </Text>
            ))}
          </VStack>
        ) : (
          '—'
        )
      },
    },
    {
      key: 'capacity',
      header: t('admin.groups.columns.capacity'),
      width: pixel(110),
      renderCell: (group: GroupRow) => {
        const live = capacity[group.id]
        if (!live) return <Text type="supporting">—</Text>
        return (
          <Text type="body">
            {t('admin.groups.concurrencyCapacity')}: {live.concurrency_used}/{live.concurrency_max}
            {live.sessions_max > 0 &&
              ` · ${t('admin.groups.sessionCapacity')}: ${live.sessions_used}/${live.sessions_max}`}
            {live.rpm_max > 0 && ` · RPM: ${live.rpm_used}/${live.rpm_max}`}
          </Text>
        )
      },
    },
    {
      key: 'actions',
      header: t('admin.groups.columns.actions'),
      width: pixel(128),
      align: 'end',
      renderCell: (group: GroupRow) => {
        const items: DropdownMenuOption[] = []
        if (!isSimpleMode) {
          items.push({
            label: t('admin.groups.duplicate'),
            icon: <Icon icon={DocumentDuplicateIcon} />,
            onClick: () => void handleDuplicate(group),
          })
          if (group.platform === 'composite') {
            items.push({
              label: t('admin.groups.compositeRoutes.action'),
              onClick: () => setCompositeRoutesGroup(group),
            })
          }
          items.push(
            { label: t('admin.groups.rateMultipliers'), onClick: () => setRateMultipliersGroup(group) },
            { label: t('admin.groups.rpmOverrides'), onClick: () => setRpmOverridesGroup(group) },
            { type: 'divider' },
          )
        }
        items.push({
          label: t('common.delete'),
          icon: <Icon icon={TrashIcon} />,
          variant: 'destructive',
          onClick: () => openDeleteDialog(group),
        })

        return (
          <HStack gap={1} hAlign="end" vAlign="center">
            <Button
              label={t('common.edit')}
              size="sm"
              variant="ghost"
              icon={<Icon icon={PencilSquareIcon} />}
              onClick={() => void openEditModal(group)}
            />
            <MoreMenu label={`${t('common.more')} · ${group.name}`} size="sm" alignment="end" items={items} />
          </HStack>
        )
      },
    },
  ]

  const modeColumns = columns.filter(
    (c) => !isSimpleMode || !['usage', 'capacity', 'rate_multiplier', 'is_exclusive', 'billing_type'].includes(c.key),
  )
  const choices = modeColumns
    .filter((c) => !['name', 'actions'].includes(c.key))
    .map((c) => ({ key: c.key, label: String(c.header) }))
  const visible = modeColumns
    .filter((c) => !choices.some((x) => x.key === c.key) || !hidden.includes(c.key))
    .map((c) => ({ ...c, sortable: !['usage', 'capacity', 'actions'].includes(c.key) }))
  return (
    <Page title={t('admin.groups.title')} description={t('admin.groups.description')}>
      <VStack gap={6} hAlign="stretch">
        {/* Filters */}
        <Card padding={4}>
          <VStack gap={3}>
            <Grid columns={{ minWidth: 200, repeat: 'fit' }} gap={3}>
              <TextInput
                label={t('common.search')}
                value={searchQuery}
                onChange={(v) => {
                  setPage(1)
                  setSearchQuery(v)
                }}
                placeholder={t('admin.groups.searchGroups')}
              />
              <Selector
                label={t('admin.groups.columns.platform')}
                value={platformFilter}
                onChange={(v) => {
                  setPage(1)
                  setPlatformFilter(v)
                }}
                options={[{ value: '', label: t('admin.groups.platforms.all') }, ...platformOptions]}
              />
              <Selector
                label={t('admin.groups.form.status')}
                value={statusFilter}
                options={[{ value: '', label: t('admin.groups.allStatus') }, ...statusOptions]}
                onChange={(v) => {
                  setPage(1)
                  setStatusFilter(v)
                }}
              />
              {!isSimpleMode && (
                <Selector
                  label={t('admin.groups.columns.type')}
                  value={exclusiveFilter}
                  options={[
                    { value: '', label: t('admin.groups.allGroups') },
                    { value: 'true', label: t('admin.groups.exclusive') },
                    { value: 'false', label: t('admin.groups.nonExclusive') },
                  ]}
                  onChange={(v) => {
                    setPage(1)
                    setExclusiveFilter(v)
                  }}
                />
              )}
            </Grid>
            <HStack gap={2} wrap="wrap">
              <ColumnPicker columns={choices} hidden={hidden} onChange={setHidden} />
              <Button
                label={t('admin.groups.createGroup')}
                variant="primary"
                icon={<Icon icon={PlusIcon} />}
                onClick={openCreateModal}
              />
              {/* Gap 44: sort order entry point */}
              {!isSimpleMode && (
                <Button
                  label={t('admin.groups.sortOrder')}
                  variant="secondary"
                  icon={<Icon icon={ArrowsUpDownIcon} />}
                  onClick={() => setShowSortDialog(true)}
                />
              )}
              <Button
                label={t('common.refresh')}
                variant="secondary"
                icon={<Icon icon={ArrowPathIcon} />}
                onClick={loadGroups}
                isLoading={loading}
              />
            </HStack>
          </VStack>
        </Card>

        {/* Table */}
        <Card padding={0} style={{ position: 'relative' }}>
          {loading && rows.length === 0 ? (
            <VStack hAlign="center" minHeight={400} paddingBlockStart={10}>
              <Spinner />
            </VStack>
          ) : rows.length === 0 ? (
            <VStack hAlign="center" minHeight={400} paddingBlockStart={10}>
              <EmptyState
                icon={<Icon icon={MagnifyingGlassIcon} />}
                title={t('admin.groups.noGroupsYet')}
                description={t('admin.groups.createFirstGroup')}
              />
            </VStack>
          ) : (
            <Table
              columns={visible}
              data={rows}
              idKey="__id"
              plugins={{ pinned, pagination, sort: sortPlugin }}
              density="compact"
              dividers="rows"
              hasHover
            />
          )}
          <LoadingOverlay show={loading && rows.length > 0} />
        </Card>
      </VStack>

      {/* Create Modal */}
      {showCreateModal && (
        <Dialog
          isOpen={showCreateModal}
          onOpenChange={(open) => setShowCreateModal(open)}
          width={720}
          maxHeight="85dvh"
          purpose="form"
        >
          <Layout
            header={
              <DialogHeader title={t('admin.groups.createGroup')} onOpenChange={(open) => setShowCreateModal(open)} />
            }
            content={
              <LayoutContent>
                <VStack gap={4} hAlign="stretch">
                  <TextInput
                    label={t('admin.groups.form.nameLabel')}
                    value={createForm.name}
                    onChange={(val) => setCreateForm((f) => ({ ...f, name: val }))}
                    placeholder={t('admin.groups.enterGroupName')}
                    isRequired
                  />
                  <TextInput
                    label={t('admin.groups.form.description')}
                    placeholder={t('admin.groups.form.descriptionPlaceholder')}
                    value={createForm.description || ''}
                    onChange={(val) => setCreateForm((f) => ({ ...f, description: val }))}
                  />
                  <Selector
                    label={t('admin.groups.columns.platform')}
                    description={t('admin.groups.platformHint')}
                    value={createForm.platform}
                    onChange={(val) => changeCreatePlatform(val as GroupPlatform)}
                    options={platformOptions.filter((p) => !isSimpleMode || p.value !== 'composite')}
                  />
                  <GroupTranslations
                    value={createForm.i18n}
                    onChange={(i18n) => setCreateForm((f) => ({ ...f, i18n }))}
                  />
                  {!isSimpleMode && (
                    <NumberInput
                      label={t('admin.groups.form.rateMultiplier')}
                      description={t('admin.groups.rateMultiplierHint')}
                      value={createForm.rate_multiplier ?? 1.0}
                      onChange={(val) => setCreateForm((f) => ({ ...f, rate_multiplier: val }))}
                      min={0}
                      step={0.1}
                    />
                  )}

                  {!isSimpleMode && (
                    <>
                      <GroupExtraFields
                        key={createForm.platform || 'anthropic'}
                        platform={createForm.platform || 'anthropic'}
                        form={createForm}
                        groupId={undefined}
                        groups={groupChoices}
                        patch={(patch) => {
                          setCreateForm((f) => ({ ...f, ...patch, name: patch.name ?? f.name }))
                          if (patch.subscription_type === 'subscription')
                            createEditor.setState((s) => ({ ...s, fallback_group_id_on_invalid_request: null }))
                        }}
                      />
                      {/* Gap 47: model pricing */}
                      <GroupModelPricingSection
                        state={createEditor.state}
                        platform={createForm.platform || 'anthropic'}
                        patch={(patch) => createEditor.setState((prev) => ({ ...prev, ...patch }))}
                      />
                      {/* Gap 47: model allowlist */}
                      <GroupModelAllowlistSection
                        state={createEditor.state}
                        isLoading={createEditor.allowlistLoading}
                        patch={(patch) => createEditor.setState((prev) => ({ ...prev, ...patch }))}
                      />
                      {/* Gap 47: routing */}
                      <GroupRoutingSection
                        state={createEditor.state}
                        platform={createForm.platform || 'anthropic'}
                        subscriptionType={createForm.subscription_type}
                        fallbackGroupOptions={createFallbackOptions}
                        invalidRequestFallbackOptions={createInvalidRequestFallbackOptions}
                        patch={(patch) => createEditor.setState((prev) => ({ ...prev, ...patch }))}
                      />
                    </>
                  )}
                </VStack>
              </LayoutContent>
            }
            footer={
              <LayoutFooter>
                <HStack gap={2} hAlign="end">
                  <Button label={t('common.cancel')} variant="secondary" onClick={() => setShowCreateModal(false)} />
                  <Button label={t('common.create')} variant="primary" onClick={handleCreate} isLoading={submitting} />
                </HStack>
              </LayoutFooter>
            }
          />
        </Dialog>
      )}

      {/* Edit Modal */}
      {showEditModal && editingGroup && (
        <Dialog
          isOpen={showEditModal}
          onOpenChange={(open) => setShowEditModal(open)}
          width={720}
          maxHeight="85dvh"
          purpose="form"
        >
          <Layout
            header={
              <DialogHeader title={t('admin.groups.editGroup')} onOpenChange={(open) => setShowEditModal(open)} />
            }
            content={
              <LayoutContent>
                <VStack gap={4} hAlign="stretch">
                  <TextInput
                    label={t('admin.groups.form.nameLabel')}
                    value={editForm.name || ''}
                    onChange={(val) => setEditForm((f) => ({ ...f, name: val }))}
                  />
                  <TextInput
                    label={t('admin.groups.form.description')}
                    placeholder={t('admin.groups.form.descriptionPlaceholder')}
                    value={editForm.description || ''}
                    onChange={(val) => setEditForm((f) => ({ ...f, description: val }))}
                  />
                  {/* The platform is fixed after creation, like the Vue form */}
                  <Selector
                    label={t('admin.groups.form.platform')}
                    description={t('admin.groups.platformNotEditable')}
                    value={editingGroup.platform}
                    options={platformOptions.filter((p) => !isSimpleMode || p.value !== 'composite')}
                    isDisabled
                  />
                  <GroupTranslations
                    value={editForm.i18n ?? editingGroup.i18n}
                    onChange={(i18n) => setEditForm((f) => ({ ...f, i18n }))}
                  />
                  {!isSimpleMode && (
                    <NumberInput
                      label={t('admin.groups.form.rateMultiplier')}
                      description={t('admin.groups.rateMultiplierHint')}
                      value={editForm.rate_multiplier ?? 1.0}
                      onChange={(val) => setEditForm((f) => ({ ...f, rate_multiplier: val }))}
                      min={0}
                      step={0.1}
                    />
                  )}

                  <Selector
                    label={t('admin.groups.form.status')}
                    isDisabled={isSimpleMode}
                    value={editForm.status || 'active'}
                    onChange={(val) => setEditForm((f) => ({ ...f, status: val as 'active' | 'inactive' }))}
                    options={statusOptions}
                  />
                  {!isSimpleMode && (
                    <>
                      <GroupExtraFields
                        key={editingGroup.platform}
                        platform={editingGroup.platform}
                        form={{ ...editingGroup, ...editForm }}
                        groupId={editingGroup.id}
                        groups={groupChoices}
                        patch={(patch) => setEditForm((f) => ({ ...f, ...patch }))}
                      />
                      {/* Gap 47: model pricing */}
                      <GroupModelPricingSection
                        state={editEditor.state}
                        platform={editingGroup.platform}
                        patch={(patch) => editEditor.setState((prev) => ({ ...prev, ...patch }))}
                      />
                      {/* Gap 47: model allowlist */}
                      <GroupModelAllowlistSection
                        state={editEditor.state}
                        isLoading={editEditor.allowlistLoading}
                        patch={(patch) => editEditor.setState((prev) => ({ ...prev, ...patch }))}
                      />
                      {/* Gap 47: routing */}
                      <GroupRoutingSection
                        state={editEditor.state}
                        platform={editingGroup.platform}
                        subscriptionType={editForm.subscription_type || editingGroup.subscription_type}
                        fallbackGroupOptions={editFallbackOptions}
                        invalidRequestFallbackOptions={editInvalidRequestFallbackOptions}
                        patch={(patch) => editEditor.setState((prev) => ({ ...prev, ...patch }))}
                      />
                    </>
                  )}
                </VStack>
              </LayoutContent>
            }
            footer={
              <LayoutFooter>
                <HStack gap={2} hAlign="end">
                  <Button label={t('common.cancel')} variant="secondary" onClick={() => setShowEditModal(false)} />
                  <Button label={t('common.save')} variant="primary" onClick={handleEdit} isLoading={submitting} />
                </HStack>
              </LayoutFooter>
            }
          />
        </Dialog>
      )}

      {/* Delete Dialog */}
      {showDeleteDialog && deletingGroup && (
        <Dialog isOpen={showDeleteDialog} onOpenChange={(open) => setShowDeleteDialog(open)}>
          <DialogHeader title={t('admin.groups.deleteGroup')} />
          <VStack gap={4}>
            <Text type="body">
              {t(
                deletingGroup.subscription_type === 'subscription'
                  ? 'admin.groups.deleteConfirmSubscription'
                  : 'admin.groups.deleteConfirm',
                { name: deletingGroup.name },
              )}
            </Text>
            <HStack gap={2} hAlign="end">
              <Button label={t('common.cancel')} variant="secondary" onClick={() => setShowDeleteDialog(false)} />
              <Button label={t('common.delete')} variant="destructive" onClick={handleDelete} isLoading={submitting} />
            </HStack>
          </VStack>
        </Dialog>
      )}

      {/* Gap 44: group sort order */}
      {showSortDialog && <GroupSortOrderDialog onClose={() => setShowSortDialog(false)} onSaved={loadGroups} />}

      {/* Gap 45: composite model routes */}
      {compositeRoutesGroup && (
        <CompositeRoutesDialog group={compositeRoutesGroup} onClose={() => setCompositeRoutesGroup(null)} />
      )}

      {/* Gap 46: per-user rate multipliers */}
      {rateMultipliersGroup && (
        <GroupRateMultipliersDialog
          group={rateMultipliersGroup}
          onClose={() => setRateMultipliersGroup(null)}
          onSaved={loadGroups}
        />
      )}

      {/* Gap 46: per-user RPM overrides */}
      {rpmOverridesGroup && (
        <GroupRPMOverridesDialog
          group={rpmOverridesGroup}
          onClose={() => setRpmOverridesGroup(null)}
          onSaved={loadGroups}
        />
      )}
    </Page>
  )
}
