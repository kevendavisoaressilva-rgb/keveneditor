export type UserRole = "admin" | "client"

export type ProjectType =
  | "motion_design"
  | "motion_graphics"
  | "motion_2d"
  | "motion_3d"
  | "vinheta"
  | "abertura"
  | "transicao"
  | "lower_third"
  | "identidade_visual"
  | "outro"

export type ProjectStatus = "pendente" | "em_producao" | "em_revisao" | "aprovado" | "concluido"

export interface Profile {
  id: string
  full_name: string | null
  role: UserRole
  job_title: string | null
  avatar_url: string | null
  client_id: string | null
}

export interface Client {
  id: string
  name: string
  contact_email: string | null
  logo_url: string | null
  brand_color: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  name: string
  date: string | null
  type: ProjectType
  status: ProjectStatus
  description: string | null
  program: string | null
  duration_seconds: number | null
  project_url: string | null
  preview_url: string | null
  thumbnail_url: string | null
  notes: string | null
  client_id: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

/** Projeto com dados do cliente (join) usado em listagens do admin. */
export interface ProjectWithClient extends Project {
  client?: Pick<Client, "id" | "name" | "brand_color"> | null
}

export const PROJECT_TYPES: { value: ProjectType; label: string }[] = [
  { value: "motion_design", label: "Motion Design" },
  { value: "motion_graphics", label: "Motion Graphics" },
  { value: "motion_2d", label: "Motion 2D" },
  { value: "motion_3d", label: "Motion 3D" },
  { value: "vinheta", label: "Vinheta" },
  { value: "abertura", label: "Abertura" },
  { value: "transicao", label: "Transição" },
  { value: "lower_third", label: "Lower Third / GC" },
  { value: "identidade_visual", label: "Identidade Visual" },
  { value: "outro", label: "Outro" },
]

export const PROJECT_STATUS: { value: ProjectStatus; label: string; tone: string }[] = [
  { value: "pendente", label: "Pendente", tone: "muted" },
  { value: "em_producao", label: "Em Produção", tone: "secondary" },
  { value: "em_revisao", label: "Em Revisão", tone: "accent" },
  { value: "aprovado", label: "Aprovado", tone: "primary" },
  { value: "concluido", label: "Concluído", tone: "primary" },
]

export function typeLabel(t: ProjectType) {
  return PROJECT_TYPES.find((x) => x.value === t)?.label ?? t
}

export function statusMeta(s: ProjectStatus) {
  return PROJECT_STATUS.find((x) => x.value === s) ?? { value: s, label: s, tone: "muted" }
}

export function formatDuration(seconds: number | null) {
  if (!seconds || seconds <= 0) return "—"
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  if (m === 0) return `${s}s`
  return `${m}m ${s.toString().padStart(2, "0")}s`
}

export function formatDate(date: string | null) {
  if (!date) return "—"
  return new Date(date + "T00:00:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}
