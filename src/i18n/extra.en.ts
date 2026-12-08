/**
 * Strings that only the React + Astryx frontend needs. Deep-merged on top of
 * the shared Vue catalogs (see core.ts), so a nested object here only adds or
 * overrides the leaves it lists. App-only UI strings live under `astryx`;
 * the other namespaces fill leaves the React pages call but the Vue catalogs
 * do not define. Keep extra.zh.ts in sync.
 */
export const extraMessages = {
  nav: {
    ops: 'Operations',
    plugins: 'Plugins',
    proxies: 'Proxies',
    promoCodes: 'Promo Codes',
    promptAudit: 'Prompt Audit',
    auditLog: 'Audit Log',
    orders: 'Orders',
    affiliateInviteRecords: 'Invitation Records',
    affiliateRebateRecords: 'Rebate Records',
    affiliateTransferRecords: 'Withdrawal Records',
  },
  astryx: {
    frontendUpdateAvailable: 'Frontend update available. Refresh to load it.',
    backendUpdateAvailable: 'Backend update available.',
    adminPanel: 'Admin console',
    adminSection: 'Admin',
    navGroups: {
      users: 'Users & Engagement',
      upstream: 'Accounts & Channels',
      billing: 'Orders & Codes',
      audit: 'Monitoring & Audit',
    },
    logoutSuccess: 'Signed out',
    notPortedTitle: 'This page has not been migrated yet',
    notPortedDescription: 'The new interface is being migrated page by page; this one is not ready yet.',
    backToDashboard: 'Back to dashboard',
    openInLegacyUi: 'Open in the classic UI',
    switchLanguage: 'Switch language',
    homeOneKey: 'One key',
    defaultSubtitle: 'Unified Multi-Model AI API Gateway',
    emailWhitelistHint: 'Allowed email domains: {domains}',
    backToHome: 'Back to home',
    keyUsageEntry: 'Check Key Usage',
    contactSupport: 'Contact',
    copied: 'Copied',
    externalLink: 'External link',
    viewRechargeOrders: 'Payment Orders',
    viewRechargeOrdersTooltip: 'Open this user’s online payment orders in a new tab',
    openAccountUrlTooltip: 'Open in new tab: {target}',
    openAccountAdminTooltip: 'Open in Accounts management in a new tab: {name}',
    sourceNotices: 'Source and licenses',
    notFoundTitle: 'Page not found',
    notFoundDescription: 'The page you are looking for does not exist or has been removed.',
    userFallback: 'User #{id}',
    accountMappingInvalid: 'Enter a JSON object with non-empty model names and target names.',
    accountSyncSaved: 'Sync uses the saved connection settings. Save separately to apply whitelist changes.',
    accountSyncNeedsSave: 'Preview does not support proxies or custom headers. Save the account before syncing models.',
    accountSyncUnchanged: 'All {count} returned models already have whitelist entries or mappings.',
    accountModelPattern: 'Model pattern',
    accountQuotaThresholdUnit: 'Threshold unit',
    accountFillPresetModels: 'Add platform presets',
    accountSectionBasic: 'Basic information',
    accountSectionConnection: 'Connection and credentials',
    accountSectionModels: 'Models and requests',
    accountSectionScheduling: 'Groups and scheduling',
    accountSectionQuota: 'Quota and reset',
    accountSectionAdvanced: 'Advanced settings and notes',
    accountOneToken: 'Enter only one refresh token when reauthorizing an existing account.',
    accountTokenLineFailed: 'Could not validate the refresh token on line {line}. No accounts were created.',
    accountAuthorized: 'Authorized · authorize again',
    accountLocation: 'Service location',
    noAccountsDescription: 'Try adjusting your filters or add a new account.',
    keyUsage: {
      showKey: 'Show key',
      hideKey: 'Hide key',
      durationMs: '{ms} ms',
      status: {
        active: 'Active',
        quotaExhausted: 'Quota Exhausted',
        expired: 'Expired',
        unknown: 'Unknown',
      },
      window: {
        fiveHours: '5H',
        daily: 'D',
        sevenDays: '7D',
        weekly: 'W',
        monthly: 'M',
      },
      resetIn: {
        days: '{d}d {h}h',
        hours: '{h}h {m}m',
        minutes: '{m}m',
      },
    },
    batchImage: {
      customIdColumn: 'Custom ID',
      promptLabel: 'Prompt',
      apiKeyLabel: 'API Key',
      outputCountShort: 'x{n}',
      agentInstruction: `---
name: sub2api-batch-image
description: Use when the user wants to batch-generate images with Gemini/Vertex, run prompts in bulk, download batch image results, or retry failed images.
---

You are the batch image execution agent in Codex. The user does not need to fill in the page form; collect the task name, prompt list and output directory from the current chat and from the files, folders or context the user provides, and only ask the user when a key decision is missing.

Default endpoint:
{endpoint}

You must do the following yourself:
1. Extract prompts from the chat or attachments. Keep the full text of every prompt and generate stable custom_ids in order, e.g. img_001, img_002.
2. Infer the task name from the user's request or context; if there is no explicit name, use the current time.
3. Infer the output directory from the user's request or context; only ask the user if they did not say where to save the results.
4. Before submitting, compute expected_output_count = the sum of every item's output_count. A single batch job is hard-capped at 200 output images; above 200 you must split the work into several jobs. Never submit one oversized job, and never treat the reference-image attachment limit as the number of images to generate.
5. If the user provides reference images, bind each one to specific items by purpose. Reference images are input attachments only, not output images. Per-item limits depend on the model: Gemini 2.5 Flash Image allows at most 3 reference images per item; Gemini 3 Pro Image allows at most 14. Do not mistake the backend attachment guard for Pro's per-item capability: after expanding by output_count, all reference-image attachments across all items are also subject to an internal protection threshold of 1000, and inline base64 reference images may total at most 128MB after decoding. The 1000 limit only lets the server reject abnormal requests; it is not a recommended scale. Split jobs proactively when there are many reference images or the request body is large.
6. Reference images consume input tokens again for every output_count; for large jobs, repeated reuse of the same reference image, or a large total reference size, prefer gs:// file_uri or split the work into several jobs.
7. Choose the API key and model: first fetch the batch image keys/models currently available; if the user named a model and the key supports it, use that model; otherwise use the default/first model available to the key. Do not show or ask about internal provider names.
8. Call the batch image API to submit, poll and download; do not ask the user to fill in the page manually.

API reference:
- Models: GET {modelsUrl}
- Submit: POST {submitUrl}
- Status: GET {jobUrl}
- Items: GET {itemsUrl}
- Download: GET {downloadUrl}
- Cancel: POST {cancelUrl}

Submit request body:
{
  "model": "<a model available to the selected key>",
  "task_name": "<inferred from the chat; current time when empty>",
  "image_size": "1K",
  "response_mime_type": "image/png",
  "items": [
    {
      "custom_id": "img_001",
      "prompt": "<full text of the first prompt>",
      "output_count": 1,
      "reference_images": [
        {
          "id": "face",
          "type": "subject",
          "mime_type": "image/png",
          "data": "<base64, without the data:image/png;base64, prefix>"
        }
      ]
    }
  ]
}

Rules:
- Never write the API key into the repository, logs, commits or your final reply.
- Never write reference-image base64 into your final reply, logs or public files. The resume record only stores reference image file names, purposes, counts and the request JSON file path; if the request JSON file contains base64, keep it in the user's output directory and never commit it to the repository.
- output_count is how many images to generate from the same prompt and reference images; default 1, at most 4 per item. It does not rely on Gemini returning several images per request; the system expands it into separate real items. Before submitting, confirm the expected number of output images does not exceed 200, and split into several jobs if it does. Never submit a job that would produce more than 200 images just because the reference attachment guard is higher.
- Batch image billing is still based on the number of successfully generated images; reference images are not charged extra. You may tell the user that reference images add a small amount of upstream input tokens and temporary storage cost, repeated per output_count, and that the hold/settled amount shown on the page is computed from the number of output images.
- Immediately after a successful submit, write a local resume record into the output directory, e.g. batch-image-resume.json. Never store the API key in it.
- The resume record must contain at least: endpoint, task_name, batch_id, model, output_dir, request_file, submitted_at, last_status, status_url, items_url, download_url, prompt_count, expected_output_count, plus a custom_id-to-prompt mapping or the request JSON file path for retrying failures.
- After every status check, update the resume record with last_checked_at, last_status, success count, failure count, actual charge and a failure summary. If the session is interrupted or paused, the next session must be able to continue querying, downloading or retrying from this file.
- Do not poll frequently. Wait about 20 to 30 seconds before the first check; while queued, check every 60 to 120 seconds; if the job is still queued after 3 consecutive checks, stop polling, tell the user the job is still queued, keep the resume record, and move on to other work or wait for the user to ask you to resume later.
- While running, check about every 60 seconds, or less often under heavy server load or for large jobs; near-complete states such as processing_results can be checked every 20 to 45 seconds.
- When the job completes, report the task name, job id, success count, failure count, actual charge and save path.
- Only download successful images. On partial failure, first show the failed custom_ids, error codes, error sources and short reasons.
- Retries may only resubmit failed items, never items that already succeeded. If a past job did not save the prompts of its failed items, tell the user it cannot be retried automatically and ask whether they can provide the original prompts.
- Before cancelling a job, warn that images already indexed as successful are still billed, and the rest of the hold is released.
- Load image previews on demand; never bulk-load image content just to view the list.`,
    },
    // gaps-b:paymentFlow:en (strings for paymentFlow; keep zh/en in sync)
    paymentFlow: {
      // end-paymentFlow-en
    },
    // gaps-b:dashboardGaps:en (strings for dashboardGaps; keep zh/en in sync)
    dashboardGaps: {
      // end-dashboardGaps-en
    },
    // gaps-b:usersAdmin:en (strings for usersAdmin; keep zh/en in sync)
    usersAdmin: {
      createUser: 'Create user',
      editUser: 'Edit user',
      emailRequired: 'Email is required',
      passwordRequired: 'Password is required',
      userCreated: 'User created',
      userUpdated: 'User updated',
      bulkEdit: 'Bulk edit',
      bulkDelete: 'Bulk delete',
      bulkEditConfirm: 'Update {count} users?',
      bulkDeleteConfirm: 'Delete {count} users?',
      selected: '{count} users selected',
      selectAtLeastOne: 'Select at least one option',
      viewApiKeys: 'View API keys',
      allowedGroups: 'Allowed groups',
      deposit: 'Deposit',
      withdraw: 'Withdraw',
      balanceHistory: 'Balance history',
      platformQuotas: 'Platform quotas',
      currentBalance: 'Current balance',
      depositAmount: 'Deposit amount',
      withdrawAmount: 'Withdraw amount',
      amountRequired: 'Amount is required',
      insufficientBalance: 'Insufficient balance',
      newBalance: 'New balance',
      noApiKeys: 'No API keys',
      noBalanceHistory: 'No balance history',
      noBalanceHistoryDescription: 'This user has no balance transactions yet',
      totalRecharged: 'Total recharged',
      notes: 'Notes',
      notesPlaceholder: 'Enter notes (optional)',
      dailyLimit: 'Daily limit',
      weeklyLimit: 'Weekly limit',
      monthlyLimit: 'Monthly limit',
      editQuota: 'Edit quota',
      nullMeansUnlimited: 'Null means unlimited',
      balanceType: 'Balance',
      affiliateBalanceType: 'Affiliate balance',
      adminBalanceType: 'Admin balance',
      keyName: 'Key name',
      keyValue: 'Key value',
      failedToLoadApiKeys: 'Failed to load API keys',
      failedToLoadGroups: 'Failed to load groups',
      failedToLoadQuotas: 'Failed to load quotas',
      // end-usersAdmin-en
    },
    // gaps-b:accountsAdmin:en (strings for accountsAdmin; keep zh/en in sync)
    accountsAdmin: {
      // end-accountsAdmin-en
    },
    // gaps-b:groupsAdmin:en (strings for groupsAdmin; keep zh/en in sync)
    groupsAdmin: {
      dialogs: {
        noUserFound: 'No matching users',
      },
      // end-groupsAdmin-en
    },
    // gaps-c: admin proxies dialogs
    proxiesAdmin: {
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      copyFormats: 'Copy format',
      selectedCount: '{count} proxies selected',
      clearSelection: 'Clear selection',
    },
    // gaps-c: admin subscriptions dialogs
    subscriptionsAdmin: {
      guideDescColumn: 'Description',
    },
    // gaps-c: admin plugins page
    pluginsAdmin: {
      columns: {
        name: 'Plugin',
        actions: 'Actions',
      },
    },
    // gaps-c: admin promo codes dialogs
    promoAdmin: {
      usageUser: 'User / used at',
    },
    // gaps-c: admin usage page
    usageAdmin: {
      userIdPlaceholder: 'Enter user ID',
      modelPlaceholder: 'Enter model name',
      groupIdPlaceholder: 'Enter group ID',
      failedToLoadStats: 'Failed to load usage statistics',
    },
  },
  usage: {
    records: 'records',
    noUsage: 'No usage records',
    startUsingApi: 'Usage records appear here after you call the API.',
    allApiKeys: 'All API Keys',
  },
  channelMonitorV2: {
    subtitle: 'Availability, first-token latency and cache rate per platform model',
    lastUpdate: 'Data through',
    overview: {
      status: 'Status',
      online: 'online',
    },
    table: {
      status: 'Status',
      requests: 'Requests',
    },
  },
  payment: {
    orderCreated: 'Order created',
    createOrderFailed: 'Failed to create order',
    noPaymentMethods: 'No payment methods available',
  },
  purchase: {
    paymentType: 'Purchase type',
  },
  keys: {
    title: 'API Keys',
    nameLabel: 'Name',
    apiKey: 'API Key',
    group: 'Group',
    statusLabel: 'Status',
    quota: 'Quota',
    lastUsedAt: 'Last Used',
    totalKeys: 'Total keys: {count}',
    noKeys: 'No keys',
    createFirstKey: 'Create your first API key to get started.',
    noResultsTitle: 'No keys found',
    noResultsDescription: 'Adjust your search or filters, or create a new key.',
    createKey: 'Create Key',
    editKey: 'Edit Key',
    deleteKey: 'Delete Key',
    useKey: 'Use Key',
    importToCcSwitch: 'Import to CC Switch',
    copyToClipboard: 'Copy to Clipboard',
    refresh: 'Refresh',
    edit: 'Edit',
    delete: 'Delete',
    allGroups: 'All Groups',
    noGroup: 'No Group',
    allStatus: 'All Status',
    active: 'Active',
    inactive: 'Inactive',
    enable: 'Active',
    disable: 'Inactive',
    bulkEditButton: 'Bulk Edit',
    useCustomKey: 'Use Custom Key',
    customKeyPlaceholder: 'Enter custom key (at least 16 characters)',
    customKeyTooShort: 'Custom key must be at least 16 characters',
    customKeyInvalidChars: 'Custom key can only contain letters, digits, underscores and hyphens',
    customKeyRequired: 'Enter a custom key',
    enableIPRestriction: 'IP Restriction',
    ipWhitelist: 'IP Whitelist',
    ipWhitelistPlaceholder: 'One IP address or CIDR per line',
    ipBlacklist: 'IP Blacklist',
    ipBlacklistPlaceholder: 'One IP address or CIDR per line',
    enableQuota: 'Quota',
    quotaPlaceholder: 'Enter quota (USD)',
    enableRateLimit: 'Rate Limit',
    rateLimit5h: '5-Hour Limit (USD)',
    rateLimit1d: 'Daily Limit (USD)',
    rateLimit7d: '7-Day Limit (USD)',
    rateLimitPlaceholder: 'Enter limit (USD)',
    enableExpiration: 'Expiration',
    expiresIn: 'Expires In',
    expires7Days: '7 Days',
    expires30Days: '30 Days',
    expires90Days: '90 Days',
    groupRequired: 'Please select a group',
    selectGroup: 'Select a group',
    namePlaceholder: 'Enter key name',
    searchPlaceholder: 'Search keys...',
    bulkEdit: {
      title: 'Bulk Edit',
      selectedCount: '{count} keys selected',
      hint: 'Check the fields to modify; unchecked fields keep their current values.',
      noFieldsEnabled: 'Check at least one field',
      success: '{count} keys updated successfully',
      partialSuccess: '{success} keys updated, {failed} failed',
      allFailed: 'All keys failed to update',
      updateFailed: 'Update failed',
      failedKeys: 'Failed keys',
    },
    deleteConfirm: 'Delete the key "{name}"?',
    deleteWarning: 'This action cannot be undone.',
    keyCreatedSuccess: 'Key created',
    keyUpdatedSuccess: 'Key updated',
    keyDeletedSuccess: 'Key deleted',
    failedToCreate: 'Failed to create key',
    failedToUpdate: 'Failed to update key',
    failedToDelete: 'Failed to delete key',
    copied: 'Copied',
    ccSwitchNotInstalled: 'CC Switch not installed',
    ccsClientSelect: {
      title: 'Select import client',
      description: 'Choose which client to import to',
      claudeCode: 'Claude Code',
      claudeCodeDesc: 'Import to Claude Code',
      geminiCli: 'Gemini CLI',
      geminiCliDesc: 'Import to Gemini CLI',
    },
    clickToChangeGroup: 'Click to change group',
    failedToChangeGroup: 'Failed to change group',
    groupChangedSuccess: 'Group changed',
    noGroupFound: 'No matching groups',
    searchGroup: 'Search groups...',
    useKeyModal: {
      title: 'Use Key',
      noGroupTitle: 'No group configuration available',
      noGroupHint: 'Contact your administrator to set up group information',
      opencode: {
        hint: 'Open this key configuration in OpenCode',
      },
    },
    endpoints: {
      available: 'Available Endpoints',
      title: 'Primary Endpoint',
      copied: 'Copied',
      default: 'Default',
      copy: 'Copy',
      speedTest: 'Speed Test',
    },
  },
  orders: {
    title: 'My Orders',
    subtitle: 'View your recharge and subscription order history',
    orderId: 'Order ID',
    type: {
      label: 'Type',
      balance: 'Recharge',
      subscription: 'Subscription',
    },
    amount: 'Amount',
    payAmount: 'Pay Amount',
    paymentMethod: 'Payment Method',
    status: {
      label: 'Status',
      pending: 'Pending',
      paid: 'Paid',
      recharging: 'Processing',
      completed: 'Completed',
      expired: 'Expired',
      cancelled: 'Cancelled',
      failed: 'Failed',
      refundRequested: 'Refund Requested',
      refunding: 'Refunding',
      refundPending: 'Refund Pending',
      partiallyRefunded: 'Partially Refunded',
      refunded: 'Refunded',
      refundFailed: 'Refund Failed',
    },
    createdAt: 'Created At',
    paidAt: 'Paid At',
    pay: 'Pay Now',
    allStatuses: 'All Statuses',
    filterByStatus: 'Filter by status',
    noOrders: 'No Orders',
    noOrdersDescription: 'You have no order history yet',
    failedToLoad: 'Failed to load orders',
  },
  availableChannels: {
    tryDifferentSearch: 'No matching channels. Try a different keyword.',
  },
  auth: {
    authentication: 'Sign in',
  },
  common: {
    name: 'Name',
    retry: 'Retry',
    status: 'Status',
    active: 'Active',
    inactive: 'Inactive',
    cancel: 'Cancel',
    create: 'Create',
    save: 'Save',
    delete: 'Delete',
    previous: 'Previous',
    next: 'Next',
    pageOf: 'Page {current} of {total}',
    none: 'None',
    enable: 'Enable',
    loadFailed: 'Failed to load',
    saveSuccess: 'Saved',
    saveFailed: 'Failed to save',
    deleteFailed: 'Failed to delete',
    autoRefreshOn: 'Auto refresh: on',
    autoRefreshOff: 'Auto refresh: off',
    clearFilters: 'Clear filters',
  },
  admin: {
    dashboard: {
      metric: 'Metric',
      topModels: 'Top 12 Models',
      topUsers: 'Top 12 Users',
    },
    users: {
      failedToUpdateStatus: 'Failed to update user status',
    },
    ops: {
      title: 'Operations Dashboard',
      subtitle: 'Real-time system health, throughput and error distribution',
      realtime: 'Real-time',
      notice: 'Coming Soon',
      comingSoon: 'Operations monitoring is under development.',
    },
    promptAudit: {
      title: 'Prompt Audit',
      subtitle: 'Review and audit user-submitted prompts',
      comingSoon: 'Prompt audit feature is under development.',
    },
    orders: {
      title: 'Order Management',
      subtitle: 'Manage user recharge and subscription orders',
      comingSoon: 'Order management is under development.',
      dashboard: {
        title: 'Orders Dashboard',
        subtitle: 'Order statistics and trends',
        period: 'Statistics period',
      },
      plans: {
        title: 'Payment Plans',
        subtitle: 'Manage recharge and subscription plans',
      },
    },
    payment: {
      admin: {
        searchOrders: 'Search orders...',
        allStatuses: 'All Statuses',
        allPaymentTypes: 'All Payment Types',
        allOrderTypes: 'All Order Types',
        noOrdersFound: 'No orders found',
        daySuffix: ' days',
        orderDetail: 'Order Details',
        orderType: 'Order Type',
        balanceOrder: 'Recharge Order',
        subscriptionOrder: 'Subscription Order',
        cancelOrderConfirm: 'Cancel this order?',
        orderCancelled: 'Order cancelled',
        retry: 'Retry',
        retrySuccess: 'Retry successful',
        refund: 'Refund',
        approveRefund: 'Approve Refund',
        retryRefund: 'Retry Refund',
        queryRefundStatus: 'Query Refund Status',
        refundSuccess: 'Refund successful',
        refundPending: 'Refund processing',
        refundAmount: 'Refund Amount',
        refundReason: 'Refund Reason',
        refundRequestInfo: 'Refund Request Info',
        refundRequestedAt: 'Requested At',
        refundRequestedBy: 'Requested By',
        refundRequestReason: 'Request Reason',
        auditLogs: 'Audit Logs',
        operator: 'Operator',
        feeRate: 'Fee Rate',
        expiresAt: 'Expires At',
        paidAt: 'Paid At',
        planName: 'Plan Name',
        group: 'Group',
        price: 'Price',
        validity: 'Validity',
        forSale: 'For Sale',
        sortOrder: 'Sort Order',
        createPlan: 'Create Plan',
        deletePlan: 'Delete Plan',
        deletePlanConfirm: 'Delete this plan?',
        groupMissing: 'Group Missing',
        totalRevenue: 'Total Revenue',
        orderCount: 'Order Count',
        averageAmount: 'Average Amount',
        paymentDistribution: 'Payment Distribution',
        topUsers: 'Top Users',
        noData: 'No Data',
      },
      status: {
        pending: 'Pending',
        paid: 'Paid',
        completed: 'Completed',
        expired: 'Expired',
        cancelled: 'Cancelled',
        failed: 'Failed',
        refunded: 'Refunded',
        refund_requested: 'Refund Requested',
        refund_pending: 'Refund Pending',
        refund_failed: 'Refund Failed',
      },
      methods: {
        alipay: 'Alipay',
        wxpay: 'WeChat Pay',
        stripe: 'Stripe',
        airwallex: 'Airwallex',
      },
    },
    affiliates: {
      title: 'Affiliate Rebates',
      invites: {
        title: 'Invitation Records',
        subtitle: 'View user invitations and referral records',
      },
      invitesDescription: 'View user invitations and referral records',
      rebates: {
        title: 'Rebate Records',
        subtitle: 'Manage rebate distribution and statistics',
      },
      rebatesDescription: 'Manage rebate distribution and statistics',
      transfers: {
        title: 'Withdrawal Records',
        subtitle: 'Process user withdrawal requests',
      },
      transfersDescription: 'Process user withdrawal requests',
    },
    accounts: {
      setupToken: 'Setup Token',
    },
    groups: {
      platforms: {
        composite: 'Composite',
      },
    },
    subscriptions: {
      fillRequired: 'Enter both the user ID and the group ID',
      columns: {
        createdAt: 'Created At',
      },
      form: {
        userId: 'User ID',
        userIdPlaceholder: 'Enter user ID',
        groupId: 'Group ID',
        groupIdPlaceholder: 'Enter subscription group ID',
      },
    },
    channelMonitor: {
      filterByProvider: 'Filter by provider',
      form: {
        openAIQuotaAccountHint: 'OpenAI quota monitoring requires an OAuth account. Select one or add one in Accounts. If you only have an API key, switch to Probe.',
        openAIQuotaAccountEmpty: 'No OpenAI OAuth accounts are available.',
        unsupportedQuotaAccount: 'This account cannot report upstream quota. Select an account that supports quota queries.',
      },
      columns: {
        status: 'Status',
      },
      stats: {
        total: 'Total monitors',
        available: 'Available',
        enabled: 'Enabled',
        avgLatency: 'Average latency',
      },
    },
    riskControl: {
      baseUrlLabel: 'Base URL',
    },
    redeem: {
      expiresInDaysLabel: 'Code expires in (days)',
      status: {
        active: 'Active',
        public: 'Public',
        private: 'Private',
        exhausted: 'Exhausted',
      },
    },
    announcements: {
      noAnnouncements: 'No announcements',
      noAnnouncementsDesc: 'Adjust the filters or create a new announcement.',
    },
    settings: {
      saveSuccess: 'Settings saved successfully',
      site: {
        siteLogoPlaceholder: 'https://example.test/logo.png',
        siteLogoHint: 'Logo image URL. Leave empty to use the default logo. An 80x80px square image is recommended.',
      },
      agreement: {
        title: 'Login agreement',
        description: 'Control whether the login page requires users to accept Markdown policy documents first.',
        enabled: 'Enable login agreement',
        displayMode: 'Display mode',
        modal: 'Modal',
        checkbox: 'Checkbox',
        checkboxHint: 'The checkbox appears below the login button and gates all login actions.',
        modalHint: 'The modal opens on the login page and gates all login actions until accepted.',
        updatedDate: 'Updated date',
        updatedDateHint: 'Changing the date or content requires fresh consent.',
        documents: 'Agreement documents',
        documentsHint: 'Document titles are customizable and content is saved as Markdown.',
        addDocument: 'Add document',
        untitledDocument: 'Untitled document',
        documentTitle: 'Document title',
        documentTitlePlaceholder: 'Example: Terms of Service',
        routeSlug: 'Route slug',
        routeSlugHint: 'The document is served at /legal/ plus this slug. Use lowercase letters, digits and hyphens.',
        content: 'Markdown content',
        contentPlaceholder: 'Write the final Markdown content here.',
        contentHint: 'Rendered to users as Markdown.',
        documentsRequired: 'At least one document is required when login agreement is enabled.',
        documentTitleRequired: 'Login agreement document title cannot be empty.',
        duplicateRoute: 'Login agreement document routes cannot be duplicated: {path}',
        defaultDocuments: {
          terms: 'Terms of Service',
          'usage-policy': 'Usage Policy',
          'supported-regions': 'Supported Countries and Regions',
          'service-specific-terms': 'Service-Specific Terms',
        },
      },
      features: {
        registration: {
          title: 'Registration & Access',
          description: 'Control new user registration and its verification requirements',
          enabled: 'Enable Registration',
          enabledHint: 'Allow new users to register',
          emailVerify: 'Email Verification',
          emailVerifyHint: 'Require email verification for new registrations',
          invitationCode: 'Invitation Code Registration',
          invitationCodeHint: 'When enabled, users must enter a valid invitation code to register',
          promoCode: 'Promo Code',
          promoCodeHint: 'Allow users to use promo codes during registration',
        },
        business: {
          title: 'Business Features',
          description: 'Subscriptions, online payment and affiliate rebates',
          subscription: 'Subscriptions',
          subscriptionHint: 'When enabled, users can buy subscription plans and see "My Subscriptions"',
          payment: 'Online Payment',
          paymentHint: 'When enabled, users can recharge and buy subscriptions online',
        },
        platform: {
          title: 'Platform Features',
          description: 'Model plaza, available channels, channel monitor, risk control and plugin management',
        },
        affiliate: {
          invalidNumber: 'Enter a number',
          wholeNumber: 'Enter a whole number',
          fixNumbers: 'Fix the highlighted numbers before saving',
          customUsers: {
            loadError: 'Failed to load custom users',
            selectedCount: '{count} users selected',
            clearSelection: 'Clear selection',
            batchRate: 'Batch Set Rate',
          },
        },
      },
      registration: {
        enabled: 'Enable Registration',
        enabledHint: 'Allow new users to register',
        emailVerify: 'Email Verification',
        emailVerifyHint: 'Require email verification for new registrations',
      },
      authentication: {
        title: 'Authentication & Sessions',
        description: 'Sign-in methods and session security',
        totp: 'Two-Factor Authentication (2FA)',
        totpHint: 'Allow users to use authenticator apps like Google Authenticator',
        passkey: 'Passkey Sign-in',
        passkeyHint: 'Allow passwordless sign-in and user-managed passkeys when the relying party is configured.',
        sessionBinding: 'Session IP/UA Binding',
        sessionBindingHint: 'Bind sessions to the client IP and User-Agent; any change invalidates the session.',
        stepUp: 'Step-up 2FA for Sensitive Actions',
        stepUpHint: 'Require a TOTP check (valid 15 minutes) before exports, backups, S3 changes and admin promotion.',
        auditLogRetention: 'Audit Log Retention (days)',
        auditLogRetentionHint: 'Audit logs older than this are deleted automatically; 0 keeps them forever (manual clear only).',
        saveHint: 'Also saves the switches under Registration Settings above.',
      },
      apiKeyAcl: {
        forwardedClientIpHeaderDuplicate: 'Already in the list',
      },
      adminApiKey: {
        regenerateSuccess: 'Admin API key regenerated',
        regenerateFailed: 'Failed to regenerate admin API key',
        deleteSuccess: 'Admin API key deleted',
        deleteFailed: 'Failed to delete admin API key',
        copied: 'Key copied to clipboard',
        copyFailed: 'Copy failed',
      },
      authSourceDefaults: {
        sourceUsers: {
          email: 'Email/password users',
          linuxdo: 'LinuxDo OAuth users',
          oidc: 'Generic OIDC OAuth users',
          wechat: 'WeChat OAuth users',
          github: 'GitHub OAuth users',
          google: 'Google OAuth users',
          dingtalk: 'DingTalk OAuth users',
        },
      },
      betaPolicy: {
        scopeApikey: 'API Key accounts only',
      },
      openaiFastPolicy: {
        scopeApikey: 'API Key accounts only',
        targetUsers: 'Target users',
        targetUsersHint: 'Search by any email keyword. Leave empty to apply to all users; API key requests from selected users match user rules first.',
      },
      payment: {
        productName: 'Product Name',
        amountLimits: 'Amount Limits',
        balanceAndRates: 'Balance & Rates',
        alipaySettings: 'Alipay Settings',
        helpContent: 'Help Content',
        rateLimit: {
          rolling: 'Rolling',
          fixed: 'Fixed',
        },
      },
      email: {
        testing: 'Testing...',
        testConnection: 'Test Connection',
        testConnectionMissingFields: 'Enter the SMTP host and port first',
        testConnectionSuccess: 'SMTP connection successful',
        testConnectionFailed: 'SMTP connection test failed',
        sending: 'Sending...',
        sendTest: 'Send Test Email',
        testEmailMissingAddress: 'Please enter a recipient email address',
        testEmailMissingFields: 'Enter the SMTP host, port and sender email first',
        testEmailSuccess: 'Test email sent successfully',
        testEmailFailed: 'Failed to send test email',
        smtp: {
          title: 'SMTP Settings',
          description: 'Configure the mail service used for verification codes and notifications',
          host: 'SMTP Host',
          port: 'SMTP Port',
          username: 'SMTP Username',
          usernamePlaceholder: 'mailbox@example.test',
          password: 'SMTP Password',
          passwordConfigured: 'configured',
          passwordPlaceholder: 'Enter SMTP password',
          passwordPlaceholderConfigured: 'Password configured, leave empty to keep it',
          fromEmail: 'From Email',
          fromName: 'From Name',
          fromNamePlaceholder: 'Sub2API',
          useTls: 'Use TLS',
          useTlsHint: 'Enable TLS encryption for the SMTP connection',
        },
        testEmail: {
          title: 'Send Test Email',
          description: 'Send a test email to verify the SMTP configuration',
          address: 'Recipient Email',
          addressPlaceholder: 'Enter a recipient email, e.g. test@example.test',
        },
      },
      backup: {
        testing: 'Testing...',
        testConnection: 'Test Connection',
        testConnectionMissingFields: 'Enter the endpoint and bucket first',
        testConnectionSuccess: 'S3 connection test succeeded',
        testConnectionFailed: 'S3 connection test failed',
        s3: {
          title: 'S3 Storage',
          description: 'S3-compatible storage (Cloudflare R2 supported) for database backups',
          endpoint: 'Endpoint',
          endpointHint: 'API URL of the S3-compatible service, e.g. AWS S3, Cloudflare R2 or MinIO',
          region: 'Region',
          regionHint: 'Bucket region; use auto for Cloudflare R2',
          accessKeyId: 'Access Key ID',
          accessKeyIdPlaceholder: 'Enter Access Key ID',
          secretAccessKey: 'Secret Access Key',
          secretKeyConfigured: 'configured',
          secretKeyPlaceholder: 'Enter Secret Access Key',
          secretKeyPlaceholderConfigured: 'Configured, leave empty to keep it',
          secretKeyHint: 'For security, a saved secret is never shown again',
          bucket: 'Bucket',
          bucketHint: 'Name of the bucket that stores backup files',
          pathPrefix: 'Key Prefix',
          pathPrefixHint: 'Path prefix for backup files inside the bucket',
        },
        auto: {
          title: 'Scheduled Backup',
          description: 'Back up the database automatically on a schedule',
          enabled: 'Enable Scheduled Backup',
          enabledHint: 'When enabled, backups run on the cron expression below',
          cronExpression: 'Cron Expression',
          cronExpressionHint: 'e.g. "0 2 * * *" for every day at 2 AM',
          retentionDays: 'Retention Days',
          retentionDaysHint: 'Backups older than this are deleted automatically',
        },
        info: {
          title: 'Notes',
          item1: 'Backups are full database dumps saved to the S3-compatible storage above.',
          item2: 'Use "Test Connection" to check the storage settings before saving.',
          item3: 'Scheduled backups follow the cron expression; expired backups are removed automatically.',
          item4: 'Create, download and restore backups manually on the Database Backup page.',
        },
      },
    },
  },
} as const
