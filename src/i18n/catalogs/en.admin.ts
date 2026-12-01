/** The rest of shared/i18n/locales/en/admin, loaded once an admin is signed in. */
import channels from '@/i18n/locales/en/admin/channels'
import accounts from '@/i18n/locales/en/admin/accounts'
import ops from '@/i18n/locales/en/admin/ops'
import settings from '@/i18n/locales/en/admin/settings'
import audit from '@/i18n/locales/en/admin/audit'
import promptAudit from '@/i18n/locales/en/admin/promptAudit'
import plugins from '@/i18n/locales/en/admin/plugins'

export default {
  admin: { ...channels, ...accounts, ...ops, ...settings, ...audit, ...promptAudit, ...plugins },
}
