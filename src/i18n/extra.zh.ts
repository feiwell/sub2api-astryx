/**
 * Strings that only the React + Astryx frontend needs. Deep-merged on top of
 * the shared Vue catalogs (see core.ts), so a nested object here only adds or
 * overrides the leaves it lists. App-only UI strings live under `astryx`;
 * the other namespaces fill leaves the React pages call but the Vue catalogs
 * do not define. Keep extra.en.ts in sync.
 */
export const extraMessages = {
  nav: {
    ops: '运维监控',
    plugins: '插件管理',
    proxies: '代理管理',
    promoCodes: '优惠码',
    promptAudit: '提示词审计',
    auditLog: '操作日志',
    orders: '订单管理',
    affiliateInviteRecords: '邀请记录',
    affiliateRebateRecords: '返利记录',
    affiliateTransferRecords: '提现记录',
  },
  astryx: {
    frontendUpdateAvailable: '前端有更新，刷新页面以加载',
    backendUpdateAvailable: '后端有更新',
    adminPanel: '管理后台',
    adminSection: '管理',
    navGroups: {
      users: '用户与运营',
      upstream: '账号与渠道',
      billing: '订单与卡券',
      audit: '监控与审计',
    },
    logoutSuccess: '已退出登录',
    notPortedTitle: '此页面尚未迁移',
    notPortedDescription: '新版界面正在逐步迁移，这个页面暂时还没有完成。',
    backToDashboard: '返回仪表盘',
    openInLegacyUi: '在旧版界面打开',
    switchLanguage: '切换语言',
    homeOneKey: '一个密钥',
    defaultSubtitle: '一站式多模型 AI API 聚合网关',
    emailWhitelistHint: '仅支持以下邮箱后缀注册：{domains}',
    backToHome: '返回首页',
    keyUsageEntry: '查询 Key 用量',
    contactSupport: '联系支持',
    copied: '已复制',
    externalLink: '外部链接',
    viewRechargeOrders: '支付订单',
    viewRechargeOrdersTooltip: '新标签页查看该用户的在线支付订单记录',
    openAccountUrlTooltip: '新标签页打开：{target}',
    openAccountAdminTooltip: '新标签页在账号管理中查看：{name}',
    sourceNotices: '源码与许可',
    notFoundTitle: '页面不存在',
    notFoundDescription: '你访问的页面不存在或已被移除。',
    userFallback: '用户 #{id}',
    accountMappingInvalid: '模型映射须为 JSON 对象，模型名和目标名均须为非空字符串。',
    accountSyncSaved: '同步使用已保存的连接设置；白名单改动需另行保存。',
    accountSyncNeedsSave: '预览不支持代理或自定义请求头。请先保存账号，再同步模型。',
    accountSyncUnchanged: '返回的 {count} 个模型已有白名单或映射，无需追加。',
    accountModelPattern: '模型匹配规则',
    accountQuotaThresholdUnit: '阈值单位',
    accountFillPresetModels: '填充平台预设模型',
    accountSectionBasic: '基础信息',
    accountSectionConnection: '连接与凭证',
    accountSectionModels: '模型与请求',
    accountSectionScheduling: '分组与调度',
    accountSectionQuota: '额度与重置',
    accountSectionAdvanced: '高级设置与备注',
    accountOneToken: '重新授权已有账号时，请只输入一个刷新令牌。',
    accountTokenLineFailed: '第 {line} 行刷新令牌验证失败，尚未创建任何账号。',
    accountAuthorized: '已授权，重新授权',
    accountLocation: '服务区域',
    noAccountsDescription: '请调整筛选条件，或添加一个新账号。',
    keyUsage: {
      showKey: '显示密钥',
      hideKey: '隐藏密钥',
      durationMs: '{ms} 毫秒',
      status: {
        active: '正常',
        quotaExhausted: '额度已用尽',
        expired: '已过期',
        unknown: '未知',
      },
      window: {
        fiveHours: '5小时',
        daily: '日',
        sevenDays: '7天',
        weekly: '周',
        monthly: '月',
      },
      resetIn: {
        days: '{d}天{h}小时',
        hours: '{h}小时{m}分',
        minutes: '{m}分',
      },
    },
    batchImage: {
      customIdColumn: 'Custom ID',
      promptLabel: 'Prompt',
      apiKeyLabel: 'API Key',
      outputCountShort: 'x{n}',
      agentInstruction: `---
name: sub2api-batch-image
description: 当用户希望用 Gemini/Vertex 批量生成图片、批量跑提示词、下载批量生图结果、重试失败图片时使用。
---

你是 Codex 中的批量生图执行 Agent。用户不需要手动填写页面表单；你应从当前聊天、用户给的文件、目录或上下文中整理任务名称、prompt 列表和输出目录，只有缺少关键决策时才向用户提问。

默认端点：
{endpoint}

你需要自己完成：
1. 从用户聊天或附件中提取 prompt。每条 prompt 保留完整文本，按顺序生成稳定 custom_id，例如 img_001、img_002。
2. 从用户要求或上下文推断任务名称；没有明确名称时用当前时间生成任务名。
3. 从用户要求或上下文推断输出目录；如果用户没有说保存到哪里，才询问用户。
4. 提交前必须先计算 expected_output_count = 所有 item 的 output_count 之和。单个批量任务硬性最多 200 张输出图；超过 200 张必须拆成多组任务，不能提交一个超大任务，也不能把参考图附件上限当成生成张数上限。
5. 如果用户提供参考图，把参考图按用途绑定到具体 item。参考图只是输入附件，不是输出图数量。模型单条限制必须按模型执行：Gemini 2.5 Flash Image 每条最多 3 张参考图；Gemini 3 Pro Image 每条最多 14 张参考图。不要把后端附件风控理解成 Pro 单条能力：按 output_count 展开后，所有 item 的参考图附件总数还有内部保护阈值 1000 个，inline base64 参考图解码后总量最多 128MB。这个 1000 只是服务器拒绝异常请求的保护阈值，不是推荐规模；参考图很多或总请求体较大时应主动拆分任务。
6. 参考图会按 output_count 重复消耗输入 token；大量任务、重复复用同一张参考图或参考图总体积较大时，优先使用 gs:// file_uri 或拆分成多组任务。
7. 选择 API Key 和模型：先获取当前可用的批量生图 Key/模型；如果用户指定模型且该 Key 支持，则使用用户指定模型；否则使用该 Key 可用模型中的默认/第一个。不要展示或询问内部 provider 名称。
8. 调用批量生图 API 提交、轮询、下载，不要求用户去页面里手填。

API 调用规范：
- 模型：GET {modelsUrl}
- 提交：POST {submitUrl}
- 查询：GET {jobUrl}
- 明细：GET {itemsUrl}
- 下载：GET {downloadUrl}
- 取消：POST {cancelUrl}

提交请求体：
{
  "model": "<按所选 Key 可用模型填写>",
  "task_name": "<从聊天推断；为空则用当前时间>",
  "image_size": "1K",
  "response_mime_type": "image/png",
  "items": [
    {
      "custom_id": "img_001",
      "prompt": "<第一条完整 prompt>",
      "output_count": 1,
      "reference_images": [
        {
          "id": "face",
          "type": "subject",
          "mime_type": "image/png",
          "data": "<base64，不含 data:image/png;base64, 前缀>"
        }
      ]
    }
  ]
}

必须遵守：
- 不要把 API Key 写入仓库、日志、提交记录或最终回复。
- 不要把参考图 base64 写入最终回复、日志或公开文件。恢复记录中只保存参考图文件名、用途、数量和请求 JSON 文件路径；若请求 JSON 文件包含 base64，应保存在用户指定输出目录且不要提交到仓库。
- output_count 表示同一 prompt 和参考图重复生成几张，默认 1，每条最多 4；这不是依赖 Gemini 单次请求返回多图，而是系统展开成多个真实任务项。提交前必须确认预计输出图总数不超过 200，超过就拆分成多组任务。绝不能因为参考图附件有更高的内部保护阈值，就提交会生成超过 200 张图的任务。
- 当前对用户的批量生图计费仍按成功输出图片数量结算，不单独对参考图加价。可以向用户说明：参考图会产生少量上游输入 token 和临时存储成本，且会随 output_count 重复计算；页面显示的冻结/结算金额按输出图片数量计算。
- 提交成功后，必须立刻在输出目录写入本地恢复记录，例如 batch-image-resume.json。不要在恢复记录里保存 API Key。
- 恢复记录至少包含：endpoint、task_name、batch_id、model、output_dir、request_file、submitted_at、last_status、status_url、items_url、download_url、prompt_count、expected_output_count，以及可用于失败重试的 custom_id 到 prompt 映射或请求 JSON 文件路径。
- 每次查询状态后更新恢复记录，写入 last_checked_at、last_status、成功数、失败数、实际扣费和失败摘要。会话中断或暂停后，下次必须能凭该文件继续查询、下载或重试。
- 不要高频轮询。首次查询等待约 20 到 30 秒；queued 状态每 60 到 120 秒查询一次；如果连续 3 次仍是 queued，就先停止主动查询，告诉用户任务仍在排队，并保留恢复记录，之后可继续其他任务或等待用户稍后让你恢复。
- running 状态每约 60 秒查询一次，服务器压力大或大批量任务时可以更久；processing_results 等接近完成的状态可每 20 到 45 秒查询一次。
- 任务完成后报告任务名、任务 id、成功数、失败数、实际扣费和保存路径。
- 只下载成功图片。部分失败时，先展示失败 custom_id、错误码、错误来源和简要原因。
- 重试只能重试失败项，不能重复提交已成功项。若历史任务没有保存失败项 prompt，必须告诉用户无法自动重试，并询问用户是否提供原 prompt。
- 取消任务前必须提醒：已被系统索引为成功的图片仍会按成功项结算扣费，其余冻结金额会释放。
- 图片预览按需加载；不要为了查看列表自动批量加载图片内容。`,
    },
    // gaps-b:paymentFlow:zh (strings for paymentFlow; keep zh/en in sync)
    paymentFlow: {
      // end-paymentFlow-zh
    },
    // gaps-b:dashboardGaps:zh (strings for dashboardGaps; keep zh/en in sync)
    dashboardGaps: {
      // end-dashboardGaps-zh
    },
    // gaps-b:usersAdmin:zh (strings for usersAdmin; keep zh/en in sync)
    usersAdmin: {
      createUser: '创建用户',
      editUser: '编辑用户',
      emailRequired: '邮箱是必填项',
      passwordRequired: '密码是必填项',
      userCreated: '用户已创建',
      userUpdated: '用户已更新',
      bulkEdit: '批量编辑',
      bulkDelete: '批量删除',
      bulkEditConfirm: '确定要更新这 {count} 个用户吗？',
      bulkDeleteConfirm: '确定要删除这 {count} 个用户吗？',
      selected: '已选择 {count} 个用户',
      selectAtLeastOne: '请至少选择一项',
      viewApiKeys: '查看 API 密钥',
      allowedGroups: '允许的分组',
      deposit: '充值',
      withdraw: '提现',
      balanceHistory: '余额历史',
      platformQuotas: '平台配额',
      currentBalance: '当前余额',
      depositAmount: '充值金额',
      withdrawAmount: '提现金额',
      amountRequired: '请输入金额',
      insufficientBalance: '余额不足',
      newBalance: '新余额',
      noApiKeys: '暂无 API 密钥',
      noBalanceHistory: '暂无余额历史记录',
      noBalanceHistoryDescription: '该用户还没有任何余额变动记录',
      totalRecharged: '总充值',
      notes: '备注',
      notesPlaceholder: '输入备注（可选）',
      dailyLimit: '日限额',
      weeklyLimit: '周限额',
      monthlyLimit: '月限额',
      editQuota: '编辑配额',
      nullMeansUnlimited: '空值表示无限制',
      balanceType: '余额',
      affiliateBalanceType: '推荐人余额',
      adminBalanceType: '管理员余额',
      keyName: '密钥名称',
      keyValue: '密钥值',
      failedToLoadApiKeys: '加载 API 密钥失败',
      failedToLoadGroups: '加载分组失败',
      failedToLoadQuotas: '加载配额失败',
      // end-usersAdmin-zh
    },
    // gaps-b:accountsAdmin:zh (strings for accountsAdmin; keep zh/en in sync)
    accountsAdmin: {
      // end-accountsAdmin-zh
    },
    // gaps-b:groupsAdmin:zh (strings for groupsAdmin; keep zh/en in sync)
    groupsAdmin: {
      dialogs: {
        noUserFound: '未找到匹配的用户',
      },
      // end-groupsAdmin-zh
    },
    // gaps-c: admin proxies dialogs
    proxiesAdmin: {
      showPassword: '显示密码',
      hidePassword: '隐藏密码',
      copyFormats: '选择复制格式',
      selectedCount: '已选择 {count} 个代理',
      clearSelection: '取消选择',
    },
    // gaps-c: admin subscriptions dialogs
    subscriptionsAdmin: {
      guideDescColumn: '说明',
    },
    // gaps-c: admin plugins page
    pluginsAdmin: {
      columns: {
        name: '插件',
        actions: '操作',
      },
    },
    // gaps-c: admin promo codes dialogs
    promoAdmin: {
      usageUser: '用户 / 使用时间',
    },
    // gaps-c: admin usage page
    usageAdmin: {
      userIdPlaceholder: '输入用户 ID',
      modelPlaceholder: '输入模型名称',
      groupIdPlaceholder: '输入分组 ID',
      failedToLoadStats: '加载使用统计失败',
    },
  },
  usage: {
    records: '条记录',
    noUsage: '暂无使用记录',
    startUsingApi: '调用 API 后，使用记录会显示在这里。',
    allApiKeys: '全部 API Key',
  },
  channelMonitorV2: {
    subtitle: '查看各平台模型的可用性、首 Token 延迟和缓存率',
    lastUpdate: '数据更新至',
    overview: {
      status: '运行状态',
      online: '在线',
    },
    table: {
      status: '状态',
      requests: '请求数',
    },
  },
  payment: {
    orderCreated: '订单已创建',
    createOrderFailed: '创建订单失败',
    noPaymentMethods: '暂无可用的支付方式',
    admin: {
      searchOrders: '搜索订单...',
      allStatuses: '全部状态',
      allPaymentTypes: '全部支付方式',
      allOrderTypes: '全部订单类型',
      noOrdersFound: '没有找到订单',
      daySuffix: '天',
      orderDetail: '订单详情',
      orderType: '订单类型',
      balanceOrder: '充值订单',
      subscriptionOrder: '订阅订单',
      cancelOrderConfirm: '确定要取消该订单吗？',
      orderCancelled: '订单已取消',
      retry: '重试',
      retrySuccess: '重试成功',
      refund: '退款',
      approveRefund: '批准退款',
      retryRefund: '重试退款',
      queryRefundStatus: '查询退款状态',
      refundSuccess: '退款成功',
      refundPending: '退款处理中',
      refundAmount: '退款金额',
      refundReason: '退款原因',
      refundRequestInfo: '退款申请信息',
      refundRequestedAt: '申请时间',
      refundRequestedBy: '申请人',
      refundRequestReason: '申请原因',
      auditLogs: '操作日志',
      operator: '操作人',
      feeRate: '手续费率',
      expiresAt: '过期时间',
      paidAt: '支付时间',
      planName: '计划名称',
      group: '分组',
      price: '价格',
      validity: '有效期',
      forSale: '在售',
      sortOrder: '排序',
      createPlan: '创建计划',
      deletePlan: '删除计划',
      deletePlanConfirm: '确定要删除该计划吗？',
      groupMissing: '分组不存在',
      totalRevenue: '总收入',
      orderCount: '订单数',
      averageAmount: '平均金额',
      paymentDistribution: '支付方式分布',
      topUsers: '顶级用户',
      noData: '暂无数据',
    },
    status: {
      pending: '待支付',
      paid: '已支付',
      completed: '已完成',
      expired: '已过期',
      cancelled: '已取消',
      failed: '失败',
      refunded: '已退款',
      refund_requested: '退款申请中',
      refund_pending: '退款待处理',
      refund_failed: '退款失败',
    },
    methods: {
      alipay: '支付宝',
      wxpay: '微信支付',
      stripe: 'Stripe',
      airwallex: 'Airwallex',
    },
  },
  purchase: {
    paymentType: '购买类型',
  },
  keys: {
    title: 'API 密钥',
    nameLabel: '名称',
    apiKey: 'API 密钥',
    group: '分组',
    statusLabel: '状态',
    quota: '额度',
    lastUsedAt: '最后使用',
    totalKeys: '总密钥数：{count}',
    noKeys: '暂无密钥',
    createFirstKey: '创建您的第一个 API 密钥以开始使用 API。',
    noResultsTitle: '没有找到匹配的密钥',
    noResultsDescription: '调整搜索或筛选条件，或创建一个新密钥。',
    createKey: '创建密钥',
    editKey: '编辑密钥',
    deleteKey: '删除密钥',
    useKey: '使用密钥',
    importToCcSwitch: '导入到 CC Switch',
    copyToClipboard: '复制到剪贴板',
    refresh: '刷新',
    edit: '编辑',
    delete: '删除',
    allGroups: '全部分组',
    noGroup: '无分组',
    allStatus: '全部状态',
    active: '启用',
    inactive: '禁用',
    enable: '启用',
    disable: '禁用',
    bulkEditButton: '批量编辑',
    useCustomKey: '使用自定义密钥',
    customKeyPlaceholder: '输入自定义密钥（至少16个字符）',
    customKeyTooShort: '自定义密钥至少需要16个字符',
    customKeyInvalidChars: '自定义密钥只能包含字母、数字、下划线和短横线',
    customKeyRequired: '请输入自定义密钥',
    enableIPRestriction: 'IP 限制',
    ipWhitelist: 'IP 白名单',
    ipWhitelistPlaceholder: '每行一个 IP 地址或 CIDR',
    ipBlacklist: 'IP 黑名单',
    ipBlacklistPlaceholder: '每行一个 IP 地址或 CIDR',
    enableQuota: '额度',
    quotaPlaceholder: '输入额度（USD）',
    enableRateLimit: '限额',
    rateLimit5h: '5小时限额 (USD)',
    rateLimit1d: '日限额 (USD)',
    rateLimit7d: '7天限额 (USD)',
    rateLimitPlaceholder: '输入限额（USD）',
    enableExpiration: '有效期',
    expiresIn: '有效期',
    expires7Days: '7天',
    expires30Days: '30天',
    expires90Days: '90天',
    groupRequired: '请选择分组',
    selectGroup: '请选择分组',
    namePlaceholder: '输入密钥名称',
    searchPlaceholder: '搜索密钥...',
    bulkEdit: {
      title: '批量编辑',
      selectedCount: '已选择 {count} 个密钥',
      hint: '勾选需要修改的字段，未勾选的字段保持原值。',
      noFieldsEnabled: '请至少勾选一个字段',
      success: '已成功更新 {count} 个密钥',
      partialSuccess: '已更新 {success} 个密钥，{failed} 个失败',
      allFailed: '全部密钥更新失败',
      updateFailed: '更新失败',
      failedKeys: '失败的密钥',
    },
    deleteConfirm: '确定要删除密钥「{name}」吗？',
    deleteWarning: '删除后将无法恢复，请谨慎操作。',
    keyCreatedSuccess: '密钥已创建',
    keyUpdatedSuccess: '密钥已更新',
    keyDeletedSuccess: '密钥已删除',
    failedToCreate: '创建密钥失败',
    failedToUpdate: '更新密钥失败',
    failedToDelete: '删除密钥失败',
    copied: '已复制',
    ccSwitchNotInstalled: 'CC Switch 未安装',
    ccsClientSelect: {
      title: '选择导入客户端',
      description: '选择要导入的客户端',
      claudeCode: 'Claude Code',
      claudeCodeDesc: '在 Claude Code 中导入',
      geminiCli: 'Gemini CLI',
      geminiCliDesc: '在 Gemini CLI 中导入',
    },
    clickToChangeGroup: '点击修改分组',
    failedToChangeGroup: '修改分组失败',
    groupChangedSuccess: '分组已修改',
    noGroupFound: '未找到匹配的分组',
    searchGroup: '搜索分组...',
    useKeyModal: {
      title: '使用密钥',
      noGroupTitle: '无可用的分组配置',
      noGroupHint: '请联系管理员配置分组信息',
      opencode: {
        hint: '在 OpenCode 中打开此密钥的配置',
      },
    },
    endpoints: {
      available: '可用端点',
      title: '主端点',
      copied: '已复制',
      default: '默认',
      copy: '复制',
      speedTest: '测速',
    },
  },
  orders: {
    title: '我的订单',
    subtitle: '查看充值和订阅订单历史',
    orderId: '订单号',
    orderNo: '订单号',
    userId: '用户 ID',
    type: {
      label: '类型',
      balance: '充值',
      subscription: '订阅',
    },
    amount: '金额',
    payAmount: '支付金额',
    paymentMethod: '支付方式',
    baseAmount: '基础金额',
    fee: '手续费',
    bonusAmount: '奖励金额',
    creditedAmount: '实际到账',
    status: {
      label: '状态',
      pending: '待支付',
      paid: '已支付',
      recharging: '充值中',
      completed: '已完成',
      expired: '已过期',
      cancelled: '已取消',
      failed: '失败',
      refund_requested: '退款申请中',
      refunding: '退款中',
      refund_pending: '退款待处理',
      partially_refunded: '部分退款',
      refunded: '已退款',
      refund_failed: '退款失败',
    },
    createdAt: '创建时间',
    paidAt: '支付时间',
    pay: '去支付',
    cancel: '取消订单',
    allStatuses: '全部状态',
    filterByStatus: '按状态筛选',
    noOrders: '暂无订单',
    noOrdersDescription: '您还没有任何订单记录',
    failedToLoad: '加载订单失败',
  },
  availableChannels: {
    tryDifferentSearch: '没有匹配的渠道，换个关键词试试',
  },
  auth: {
    authentication: '登录',
  },
  common: {
    name: '名称',
    retry: '重试',
    status: '状态',
    active: '启用',
    inactive: '禁用',
    cancel: '取消',
    create: '创建',
    save: '保存',
    delete: '删除',
    previous: '上一页',
    next: '下一页',
    pageOf: '第 {current} 页，共 {total} 页',
    none: '无',
    enable: '启用',
    loadFailed: '加载失败',
    saveSuccess: '保存成功',
    saveFailed: '保存失败',
    deleteFailed: '删除失败',
    autoRefreshOn: '自动刷新：开',
    autoRefreshOff: '自动刷新：关',
    clearFilters: '清除筛选',
  },
  admin: {
    dashboard: {
      metric: '统计指标',
      topModels: 'Top 12 模型',
      topUsers: 'Top 12 用户',
    },
    users: {
      failedToUpdateStatus: '更新用户状态失败',
    },
    ops: {
      title: '运维监控',
      subtitle: '实时查看系统运行状态、请求吞吐量和错误分布',
      realtime: '实时监控',
      notice: '功能即将推出',
      comingSoon: '运维监控功能正在开发中，敬请期待。',
    },
    promptAudit: {
      title: '提示词审计',
      subtitle: '查看和审计用户提交的提示词内容',
      comingSoon: '提示词审计功能正在开发中。',
    },
    orders: {
      title: '订单管理',
      subtitle: '管理用户的充值和订阅订单',
      comingSoon: '订单管理功能正在开发中。',
      dashboard: {
        title: '订单概览',
        subtitle: '订单统计和趋势分析',
        period: '统计周期',
      },
      plans: {
        title: '支付计划',
        subtitle: '管理充值和订阅计划',
      },
    },
    affiliates: {
      title: '邀请返利',
      invites: {
        title: '邀请记录',
        subtitle: '查看用户邀请和返利记录',
      },
      invitesDescription: '查看用户邀请和返利记录',
      rebates: {
        title: '返利记录',
        subtitle: '管理返利发放和统计',
      },
      rebatesDescription: '管理返利发放和统计',
      transfers: {
        title: '提现记录',
        subtitle: '处理用户提现申请',
      },
      transfersDescription: '处理用户提现申请',
    },
    accounts: {
      setupToken: '设置令牌',
    },
    groups: {
      platforms: {
        composite: '组合路由',
      },
    },
    subscriptions: {
      fillRequired: '请填写用户 ID 和分组 ID',
      columns: {
        createdAt: '创建时间',
      },
      form: {
        userId: '用户 ID',
        userIdPlaceholder: '请输入用户 ID',
        groupId: '分组 ID',
        groupIdPlaceholder: '请输入订阅分组 ID',
      },
    },
    channelMonitor: {
      filterByProvider: '按供应商筛选',
      form: {
        openAIQuotaAccountHint: 'OpenAI 配额监控需要 OAuth 账号。请在账号管理中添加或选择已有的 OAuth 账号；如果只有 API Key，请改用「探活」。',
        openAIQuotaAccountEmpty: '没有可选的 OpenAI OAuth 账号。',
        unsupportedQuotaAccount: '此账号不支持查询上游配额。请选择支持配额查询的账号。',
      },
      columns: {
        status: '状态',
      },
      stats: {
        total: '监控总数',
        available: '可用',
        enabled: '已启用',
        avgLatency: '平均延迟',
      },
    },
    riskControl: {
      baseUrlLabel: '审计接口地址',
    },
    redeem: {
      expiresInDaysLabel: '兑换码有效期（天）',
      status: {
        active: '可用',
        public: '公开',
        private: '私密',
        exhausted: '已用尽',
      },
    },
    announcements: {
      noAnnouncements: '暂无公告',
      noAnnouncementsDesc: '调整筛选条件，或创建一条新公告。',
    },
    settings: {
      saveSuccess: '设置保存成功',
      site: {
        siteLogoPlaceholder: 'https://example.test/logo.png',
        siteLogoHint: '填写 Logo 图片地址，留空则使用默认 Logo。建议使用 80x80px 的正方形图片。',
      },
      agreement: {
        title: '登录条款确认',
        description: '控制登录页是否要求用户先阅读并同意服务条款、隐私政策或其他 Markdown 文档。',
        enabled: '启用登录条款确认',
        displayMode: '展示形式',
        modal: '弹窗',
        checkbox: '复选框',
        checkboxHint: '复选框会显示在登录按钮下方，未勾选前所有登录入口禁用。',
        modalHint: '弹窗会在登录页打开，用户拒绝后所有登录入口保持禁用。',
        updatedDate: '条款更新日期',
        updatedDateHint: '日期或文档内容变化后，用户需要重新同意。',
        documents: '协议文档',
        documentsHint: '文档名称可自定义，内容按 Markdown 保存。可参考：服务条款、使用政策、支持的国家和地区、服务特定条款。',
        addDocument: '添加文档',
        untitledDocument: '未命名文档',
        documentTitle: '文档名称',
        documentTitlePlaceholder: '例如：服务条款',
        routeSlug: '路由标识',
        routeSlugHint: '文档的访问地址为 /legal/ 加上该标识，建议使用小写字母、数字和短横线。',
        content: 'Markdown 内容',
        contentPlaceholder: '在这里填写正式 Markdown 内容。',
        contentHint: '内容按 Markdown 渲染给用户。',
        documentsRequired: '启用登录条款确认时，至少需要保留一份文档。',
        documentTitleRequired: '登录条款文档名称不能为空。',
        duplicateRoute: '登录条款文档路由不能重复：{path}',
        defaultDocuments: {
          terms: '服务条款',
          'usage-policy': '使用政策',
          'supported-regions': '支持的国家和地区',
          'service-specific-terms': '服务特定条款',
        },
      },
      features: {
        registration: {
          title: '注册与访问',
          description: '控制新用户注册以及注册时的验证要求',
          enabled: '开放注册',
          enabledHint: '允许新用户注册',
          emailVerify: '邮箱验证',
          emailVerifyHint: '新用户注册时需要验证邮箱',
          invitationCode: '邀请码注册',
          invitationCodeHint: '开启后，用户注册时需要填写有效的邀请码',
          promoCode: '优惠码',
          promoCodeHint: '允许用户在注册时使用优惠码',
        },
        business: {
          title: '业务功能',
          description: '订阅、在线支付和邀请返利等业务功能',
          subscription: '订阅功能',
          subscriptionHint: '开启后用户端提供订阅套餐与「我的订阅」入口',
          payment: '在线支付',
          paymentHint: '开启后用户可在线充值和购买订阅',
        },
        platform: {
          title: '平台功能',
          description: '模型广场、可用渠道、渠道监控、风控中心和插件管理等平台功能',
        },
        affiliate: {
          invalidNumber: '请输入数字',
          wholeNumber: '请输入整数',
          fixNumbers: '请先修正标红的数字再保存',
          customUsers: {
            loadError: '加载专属用户失败',
            selectedCount: '已选择 {count} 位用户',
            clearSelection: '取消选择',
            batchRate: '批量设置比例',
          },
        },
      },
      registration: {
        enabled: '开放注册',
        enabledHint: '允许新用户注册',
        emailVerify: '邮箱验证',
        emailVerifyHint: '新用户注册时需要验证邮箱',
      },
      authentication: {
        title: '认证与会话',
        description: '登录认证方式与会话安全',
        totp: '双因素认证 (2FA)',
        totpHint: '允许用户使用 Google Authenticator 等应用进行二次验证',
        passkey: 'Passkey 登录',
        passkeyHint: '当依赖方配置有效时，允许无密码登录及用户自行管理 Passkey。',
        sessionBinding: '会话 IP/UA 绑定',
        sessionBindingHint: '将登录会话与客户端 IP 和 User-Agent 绑定，任一变化即强制该会话失效并需重新登录。',
        stepUp: '敏感操作二次验证 (step-up 2FA)',
        stepUpHint: '开启后，导出、备份、S3 配置修改、提升管理员等敏感操作需要先完成 TOTP 二次验证（15 分钟内有效）。',
        auditLogRetention: '操作日志保留天数',
        auditLogRetentionHint: '超过该天数的操作日志将被自动清理；填 0 表示永久保留（仅支持手动清空）。',
        saveHint: '同时保存上方「注册设置」里的开关。',
      },
      apiKeyAcl: {
        forwardedClientIpHeaderDuplicate: '已在列表中',
      },
      adminApiKey: {
        regenerateSuccess: '管理员 API Key 已重新生成',
        regenerateFailed: '重新生成管理员 API Key 失败',
        deleteSuccess: '管理员 API Key 已删除',
        deleteFailed: '删除管理员 API Key 失败',
        copied: '密钥已复制到剪贴板',
        copyFailed: '复制失败',
      },
      authSourceDefaults: {
        sourceUsers: {
          email: '邮箱密码注册用户',
          linuxdo: 'LinuxDo OAuth 用户',
          oidc: '通用 OIDC OAuth 用户',
          wechat: '微信 OAuth 用户',
          github: 'GitHub OAuth 用户',
          google: 'Google OAuth 用户',
          dingtalk: '钉钉 OAuth 用户',
        },
      },
      betaPolicy: {
        scopeApikey: '仅 API Key 账号',
      },
      openaiFastPolicy: {
        scopeApikey: '仅 API Key 账号',
        targetUsers: '指定用户',
        targetUsersHint: '输入任意邮箱关键词进行模糊搜索。留空表示对全部用户生效；选中用户的 API Key 请求优先匹配用户规则。',
      },
      payment: {
        productName: '商品名称',
        amountLimits: '金额限制',
        balanceAndRates: '余额与费率',
        alipaySettings: '支付宝设置',
        helpContent: '帮助内容',
        rateLimit: {
          rolling: '滚动',
          fixed: '固定',
        },
      },
      email: {
        testing: '测试中...',
        testConnection: '测试连接',
        testConnectionMissingFields: '请先填写 SMTP 主机和端口',
        testConnectionSuccess: 'SMTP 连接成功',
        testConnectionFailed: 'SMTP 连接测试失败',
        sending: '发送中...',
        sendTest: '发送测试邮件',
        testEmailMissingAddress: '请输入收件人邮箱地址',
        testEmailMissingFields: '请先填写 SMTP 主机、端口和发件人邮箱',
        testEmailSuccess: '测试邮件发送成功',
        testEmailFailed: '发送测试邮件失败',
        smtp: {
          title: 'SMTP 设置',
          description: '配置用于发送验证码和通知的邮件服务',
          host: 'SMTP 主机',
          port: 'SMTP 端口',
          username: 'SMTP 用户名',
          usernamePlaceholder: 'mailbox@example.test',
          password: 'SMTP 密码',
          passwordConfigured: '已配置',
          passwordPlaceholder: '输入 SMTP 密码',
          passwordPlaceholderConfigured: '密码已配置，留空以保留当前值',
          fromEmail: '发件人邮箱',
          fromName: '发件人名称',
          fromNamePlaceholder: 'Sub2API',
          useTls: '使用 TLS',
          useTlsHint: '为 SMTP 连接启用 TLS 加密',
        },
        testEmail: {
          title: '发送测试邮件',
          description: '发送测试邮件以验证 SMTP 配置',
          address: '收件人邮箱',
          addressPlaceholder: '输入收件人邮箱，例如 test@example.test',
        },
      },
      backup: {
        testing: '测试中...',
        testConnection: '测试连接',
        testConnectionMissingFields: '请先填写端点地址和存储桶',
        testConnectionSuccess: 'S3 连接测试成功',
        testConnectionFailed: 'S3 连接测试失败',
        s3: {
          title: 'S3 存储配置',
          description: '配置 S3 兼容存储（支持 Cloudflare R2），用于保存数据库备份',
          endpoint: '端点地址',
          endpointHint: 'S3 兼容服务的 API 地址，例如 AWS S3、Cloudflare R2 或 MinIO',
          region: '区域',
          regionHint: '存储桶所在区域；Cloudflare R2 可填写 auto',
          accessKeyId: 'Access Key ID',
          accessKeyIdPlaceholder: '输入 Access Key ID',
          secretAccessKey: 'Secret Access Key',
          secretKeyConfigured: '已配置',
          secretKeyPlaceholder: '输入 Secret Access Key',
          secretKeyPlaceholderConfigured: '已配置，留空保持不变',
          secretKeyHint: '出于安全考虑，已保存的密钥不会回显',
          bucket: '存储桶',
          bucketHint: '用于保存备份文件的存储桶名称',
          pathPrefix: 'Key 前缀',
          pathPrefixHint: '备份文件在存储桶中的路径前缀',
        },
        auto: {
          title: '定时备份',
          description: '按计划自动备份数据库',
          enabled: '启用定时备份',
          enabledHint: '开启后按下方 Cron 表达式自动创建备份',
          cronExpression: 'Cron 表达式',
          cronExpressionHint: '例如 "0 2 * * *" 表示每天凌晨 2 点',
          retentionDays: '备份过期天数',
          retentionDaysHint: '超过此天数的备份会被自动删除',
        },
        info: {
          title: '说明',
          item1: '备份为数据库全量备份，保存到上方配置的 S3 兼容存储。',
          item2: '保存前可先点击「测试连接」确认存储配置可用。',
          item3: '定时备份按 Cron 表达式执行，过期的备份会被自动清理。',
          item4: '手动创建、下载和恢复备份请前往「数据库备份」管理页。',
        },
      },
    },
  },
} as const
