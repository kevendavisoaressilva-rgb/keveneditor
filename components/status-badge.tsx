import { Badge } from "@/components/ui/badge"
import { statusMeta, type ProjectStatus } from "@/lib/domain"

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const meta = statusMeta(status)
  return <Badge tone={meta.tone as never}>{meta.label}</Badge>
}
