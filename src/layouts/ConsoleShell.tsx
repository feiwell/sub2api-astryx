import { AdminComplianceGate } from '~/components/admin/AdminComplianceGate'
import { AppLayout } from './AppLayout'

export default function ConsoleShell() {
  return <AdminComplianceGate><AppLayout /></AdminComplianceGate>
}
