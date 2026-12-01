/**
 * Everything the console needs before an admin page opens. The admin catalog
 * (./en.admin.ts) is left out; only the admin sections that user pages read
 * (dashboard charts, usage columns, group platforms, redeem types) stay here.
 * Mirrors shared/i18n/locales/en/index.ts, which still bundles the whole tree.
 */
import adminAccessKeys from '@/i18n/locales/en/adminAccessKeys'
import mcp from '@/i18n/locales/en/mcp'
import landing from '@/i18n/locales/en/landing'
import common from '@/i18n/locales/en/common'
import dashboard from '@/i18n/locales/en/dashboard'
import channelMonitorV2 from '@/i18n/locales/en/channelMonitorV2'
import batchImage from '@/i18n/locales/en/batchImage'
import overview from '@/i18n/locales/en/admin/overview'
import resources from '@/i18n/locales/en/admin/resources'
import misc from '@/i18n/locales/en/misc'

export { extraMessages as extra } from '../extra.en'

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
