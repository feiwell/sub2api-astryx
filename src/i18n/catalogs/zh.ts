/**
 * Everything the console needs before an admin page opens. The admin catalog
 * (./zh.admin.ts) is left out; only the admin sections that user pages read
 * (dashboard charts, usage columns, group platforms, redeem types) stay here.
 * Mirrors shared/i18n/locales/zh/index.ts, which still bundles the whole tree.
 */
import adminAccessKeys from '@/i18n/locales/zh/adminAccessKeys'
import mcp from '@/i18n/locales/zh/mcp'
import landing from '@/i18n/locales/zh/landing'
import common from '@/i18n/locales/zh/common'
import dashboard from '@/i18n/locales/zh/dashboard'
import channelMonitorV2 from '@/i18n/locales/zh/channelMonitorV2'
import batchImage from '@/i18n/locales/zh/batchImage'
import overview from '@/i18n/locales/zh/admin/overview'
import resources from '@/i18n/locales/zh/admin/resources'
import misc from '@/i18n/locales/zh/misc'

export { extraMessages as extra } from '../extra.zh'
// Astryx's own component strings; en ships inside Astryx.
export { default as astryx } from '@astryxdesign/core/locales/zh-CN.generated.js'

export default {
  adminAccessKeys,
  mcp,
  ...landing,
  ...common,
  ...dashboard,
  ...channelMonitorV2,
  ...batchImage,
  admin: { ...overview, ...resources },
  ...misc,
}
