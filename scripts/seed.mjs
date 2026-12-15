import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error("[seed] Faltando SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const users = [
  {
    email: "keven@ieltv.com",
    password: "IELTV@2026",
    meta: { full_name: "Keven", role: "admin", job_title: "Motion Designer" },
  },
  {
    email: "contato@ieltv.com",
    password: "IELTV@2026",
    meta: { full_name: "Equipe IELTV", role: "client", job_title: "Cliente" },
  },
]

const ids = {}

for (const u of users) {
  // tenta achar usuário existente
  const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
  const existing = list?.users?.find((x) => x.email === u.email)
  if (existing) {
    await admin.auth.admin.updateUserById(existing.id, {
      password: u.password,
      email_confirm: true,
      user_metadata: u.meta,
    })
    ids[u.meta.role] = existing.id
    console.log(`[seed] atualizado: ${u.email}`)
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: u.meta,
    })
    if (error) {
      console.error(`[seed] erro ao criar ${u.email}:`, error.message)
    } else {
      ids[u.meta.role] = data.user.id
      console.log(`[seed] criado: ${u.email}`)
    }
  }
}

// garante que o profile reflita o role (caso trigger não tenha rodado com metadata)
for (const u of users) {
  const id = ids[u.meta.role]
  if (!id) continue
  await admin.from("profiles").upsert(
    {
      id,
      full_name: u.meta.full_name,
      role: u.meta.role,
      job_title: u.meta.job_title,
    },
    { onConflict: "id" },
  )
}

const adminId = ids["admin"]

// projetos de demonstração
const projects = [
  {
    name: "Vinheta de Abertura - Programa Domingo Show",
    date: "2026-07-02",
    type: "vinheta",
    status: "concluido",
    program: "Domingo Show",
    duration_seconds: 12,
    description: "Vinheta de abertura com logo 3D animado e elementos arcade.",
    notes: "Entregue em 4K, versão vertical e horizontal.",
  },
  {
    name: "Lower Thirds - Jornal IELTV Notícias",
    date: "2026-07-10",
    type: "lower_third",
    status: "aprovado",
    program: "IELTV Notícias",
    duration_seconds: 6,
    description: "Pacote de GCs animados para escalação e nomes de convidados.",
  },
  {
    name: "Transições Neon - Games Arena",
    date: "2026-07-15",
    type: "transicao",
    status: "em_revisao",
    program: "Games Arena",
    duration_seconds: 3,
    description: "Conjunto de transições estilo glitch e pixel para o programa de e-sports.",
  },
  {
    name: "Identidade Visual - Nova Temporada",
    date: "2026-07-20",
    type: "identidade_visual",
    status: "em_producao",
    program: "Institucional",
    duration_seconds: 30,
    description: "Reformulação completa da identidade motion do canal.",
  },
  {
    name: "Motion 3D - Troféu IELTV Awards",
    date: "2026-07-25",
    type: "motion_3d",
    status: "em_producao",
    program: "IELTV Awards",
    duration_seconds: 20,
    description: "Animação 3D do troféu com materiais metálicos e iluminação de palco.",
  },
  {
    name: "Motion Graphics - Chamada Semanal",
    date: "2026-07-28",
    type: "motion_graphics",
    status: "pendente",
    program: "Programação",
    duration_seconds: 15,
    description: "Chamada com destaques da grade da semana.",
  },
]

// limpa e insere
await admin.from("projects").delete().neq("id", "00000000-0000-0000-0000-000000000000")
const { error: insErr } = await admin.from("projects").insert(
  projects.map((p) => ({ ...p, created_by: adminId })),
)
if (insErr) console.error("[seed] erro projetos:", insErr.message)
else console.log(`[seed] ${projects.length} projetos inseridos`)

console.log("[seed] concluído")
