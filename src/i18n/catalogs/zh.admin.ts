/** The rest of shared/i18n/locales/zh/admin, loaded once an admin is signed in. */
import channels from '@/i18n/locales/zh/admin/channels'
import accounts from '@/i18n/locales/zh/admin/accounts'
import ops from '@/i18n/locales/zh/admin/ops'
import settings from '@/i18n/locales/zh/admin/settings'
import audit from '@/i18n/locales/zh/admin/audit'
import promptAudit from '@/i18n/locales/zh/admin/promptAudit'
import plugins from '@/i18n/locales/zh/admin/plugins'

export default {
  admin: { ...channels, ...accounts, ...ops, ...settings, ...audit, ...promptAudit, ...plugins },
}
