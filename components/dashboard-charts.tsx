"use client"

import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const NEON = [
  "oklch(0.64 0.26 349)", // magenta
  "oklch(0.52 0.25 300)", // purple
  "oklch(0.87 0.18 99)", // yellow
  "oklch(0.7 0.18 200)", // cyan
  "oklch(0.72 0.2 30)", // orange
]

function TooltipBox({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      {label && <p className="mb-0.5 font-medium text-popover-foreground">{label}</p>}
      <p className="text-muted-foreground">
        <span className="font-semibold text-foreground">{payload[0].value}</span> trabalho(s)
      </p>
    </div>
  )
}

export function MonthlyBarChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <XAxis dataKey="name" stroke="oklch(0.72 0.04 300)" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="oklch(0.72 0.04 300)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip content={<TooltipBox />} cursor={{ fill: "oklch(1 0 0 / 5%)" }} />
        <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="oklch(0.64 0.26 349)" maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function StatusPieChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <ResponsiveContainer width="100%" height={200} className="max-w-[220px]">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={3}
            stroke="none"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={NEON[i % NEON.length]} />
            ))}
          </Pie>
          <Tooltip content={<TooltipBox />} />
        </PieChart>
      </ResponsiveContainer>
      <ul className="flex flex-1 flex-col gap-2">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2 text-sm">
            <span className="size-3 rounded-full" style={{ backgroundColor: NEON[i % NEON.length] }} />
            <span className="text-muted-foreground">{d.name}</span>
            <span className="ml-auto font-semibold">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function TypeBarChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 38)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          stroke="oklch(0.72 0.04 300)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={130}
        />
        <Tooltip content={<TooltipBox />} cursor={{ fill: "oklch(1 0 0 / 5%)" }} />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={26}>
          {data.map((_, i) => (
            <Cell key={i} fill={NEON[i % NEON.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
