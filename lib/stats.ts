import { PROJECT_STATUS, PROJECT_TYPES, type Project } from "@/lib/domain"

export function computeStats(projects: Project[]) {
  const total = projects.length
  const concluidos = projects.filter((p) => p.status === "concluido" || p.status === "aprovado").length
  const emAndamento = projects.filter((p) => p.status === "em_producao" || p.status === "em_revisao").length
  const pendentes = projects.filter((p) => p.status === "pendente").length
  const totalSegundos = projects.reduce((acc, p) => acc + (p.duration_seconds ?? 0), 0)

  const byStatus = PROJECT_STATUS.map((s) => ({
    name: s.label,
    value: projects.filter((p) => p.status === s.value).length,
    status: s.value,
  })).filter((x) => x.value > 0)

  const byType = PROJECT_TYPES.map((t) => ({
    name: t.label,
    value: projects.filter((p) => p.type === t.value).length,
  })).filter((x) => x.value > 0)

  // últimos 6 meses
  const now = new Date()
  const months: { name: string; value: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const label = d.toLocaleDateString("pt-BR", { month: "short" })
    const value = projects.filter((p) => {
      if (!p.date) return false
      const pd = new Date(p.date + "T00:00:00")
      return pd.getFullYear() === d.getFullYear() && pd.getMonth() === d.getMonth()
    }).length
    months.push({ name: label, value })
  }

  return { total, concluidos, emAndamento, pendentes, totalSegundos, byStatus, byType, months }
}

export function formatTotalDuration(seconds: number) {
  const m = Math.round(seconds / 60)
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  const rem = m % 60
  return `${h}h ${rem.toString().padStart(2, "0")}m`
}
