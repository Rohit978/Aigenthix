"use client"

import * as React from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  PolarAngleAxis,
  XAxis,
  YAxis,
} from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  trafficData,
  tokenUsageData,
  costData,
  latencyDistribution,
  modelUsage,
  errorData,
  activeUsersData,
  savingsData,
} from "@/lib/mock-data"
import {
  fetchTrafficOverTime,
  fetchTokensOverTime,
  fetchCostByProvider,
  fetchLatencyDistribution,
  fetchErrorsOverTime,
  fetchActiveUsersOverTime,
  fetchCachingStats,
  fetchOverview,
} from "@/lib/api"

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fontSize: 11 },
  stroke: "var(--muted-foreground)",
} as const

const providerConfig: ChartConfig = {
  openai: { label: "OpenAI", color: "var(--chart-1)" },
  gemini: { label: "Gemini", color: "var(--chart-2)" },
  claude: { label: "Claude", color: "var(--chart-3)" },
}

export function TrafficChart({ height = 260 }: { height?: number }) {
  const [data, setData] = React.useState<any[]>([])

  React.useEffect(() => {
    let active = true
    async function load() {
      const res = await fetchTrafficOverTime()
      if (res && res.length > 0 && active) {
        setData(res)
      } else if (active) {
        setData(trafficData(24))
      }
    }
    load()
    const interval = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <ChartContainer config={providerConfig} className="w-full" style={{ height }}>
      <LineChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="time" {...axisProps} minTickGap={40} />
        <YAxis {...axisProps} width={36} />
        <ChartTooltip content={<ChartTooltipContent />} />
        {(["openai", "gemini", "claude"] as const).map((k) => (
          <Line
            key={k}
            type="monotone"
            dataKey={k}
            stroke={`var(--color-${k})`}
            strokeWidth={2}
            dot={false}
            isAnimationActive
            animationDuration={600}
          />
        ))}
      </LineChart>
    </ChartContainer>
  )
}

export function TokenAreaChart({ height = 260 }: { height?: number }) {
  const config: ChartConfig = {
    input: { label: "Input tokens", color: "var(--chart-1)" },
    output: { label: "Output tokens", color: "var(--chart-3)" },
  }
  const [data, setData] = React.useState<any[]>([])

  React.useEffect(() => {
    let active = true
    async function load() {
      const res = await fetchTokensOverTime()
      if (res && res.length > 0 && active) {
        setData(res)
      } else if (active) {
        setData(tokenUsageData(24))
      }
    }
    load()
    const interval = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="fill-input" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.5} />
            <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.04} />
          </linearGradient>
          <linearGradient id="fill-output" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.5} />
            <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="time" {...axisProps} minTickGap={40} />
        <YAxis {...axisProps} width={40} tickFormatter={(v) => v > 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area type="monotone" dataKey="input" stroke="var(--chart-1)" strokeWidth={2} fill="url(#fill-input)" stackId="1" />
        <Area type="monotone" dataKey="output" stroke="var(--chart-3)" strokeWidth={2} fill="url(#fill-output)" stackId="1" />
      </AreaChart>
    </ChartContainer>
  )
}

export function CostBarChart({ height = 260 }: { height?: number }) {
  const [data, setData] = React.useState<any[]>([])

  React.useEffect(() => {
    let active = true
    async function load() {
      const res = await fetchCostByProvider()
      if (res && res.length > 0 && active) {
        setData(res)
      } else if (active) {
        setData(costData())
      }
    }
    load()
    const interval = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <ChartContainer config={providerConfig} className="w-full" style={{ height }}>
      <BarChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="day" {...axisProps} />
        <YAxis {...axisProps} width={40} tickFormatter={(v) => `$${v}`} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="openai" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} />
        <Bar dataKey="gemini" stackId="a" fill="var(--chart-2)" />
        <Bar dataKey="claude" stackId="a" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}

export function LatencyChart({ height = 260 }: { height?: number }) {
  const config: ChartConfig = { count: { label: "Requests", color: "var(--chart-2)" } }
  const [data, setData] = React.useState<any[]>([])

  React.useEffect(() => {
    let active = true
    async function load() {
      const res = await fetchLatencyDistribution()
      if (res && res.length > 0 && active) {
        setData(res)
      } else if (active) {
        setData(latencyDistribution())
      }
    }
    load()
    const interval = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <BarChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="bucket" {...axisProps} />
        <YAxis {...axisProps} width={40} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="count" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}

export function ModelPieChart({ height = 260 }: { height?: number }) {
  const config: ChartConfig = {
    OpenAI: { label: "OpenAI", color: "var(--chart-1)" },
    Gemini: { label: "Gemini", color: "var(--chart-2)" },
    Claude: { label: "Claude", color: "var(--chart-3)" },
  }
  const [data, setData] = React.useState<any[]>([])

  React.useEffect(() => {
    let active = true
    async function load() {
      const res = await fetchTrafficOverTime()
      if (res && res.length > 0 && active) {
        let openai = 0
        let gemini = 0
        let claude = 0
        for (const r of res) {
          openai += r.openai || 0
          gemini += r.gemini || 0
          claude += r.claude || 0
        }
        setData([
          { name: "OpenAI", value: openai || 1, fill: "var(--chart-1)" },
          { name: "Gemini", value: gemini || 1, fill: "var(--chart-2)" },
          { name: "Claude", value: claude || 1, fill: "var(--chart-3)" },
        ])
      } else if (active) {
        setData(modelUsage())
      }
    }
    load()
    const interval = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <ChartContainer config={config} className="mx-auto aspect-square" style={{ height }}>
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={60}
          outerRadius={92}
          paddingAngle={3}
          strokeWidth={2}
          stroke="var(--card)"
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Pie>
      </PieChart>
    </ChartContainer>
  )
}

export function ErrorChart({ height = 260 }: { height?: number }) {
  const config: ChartConfig = {
    e4xx: { label: "4xx", color: "var(--chart-5)" },
    e5xx: { label: "5xx", color: "var(--destructive)" },
  }
  const [data, setData] = React.useState<any[]>([])

  React.useEffect(() => {
    let active = true
    async function load() {
      const res = await fetchErrorsOverTime()
      if (res && res.length > 0 && active) {
        setData(res)
      } else if (active) {
        setData(errorData(24))
      }
    }
    load()
    const interval = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="fill-5xx" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--destructive)" stopOpacity={0.5} />
            <stop offset="95%" stopColor="var(--destructive)" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="time" {...axisProps} minTickGap={40} />
        <YAxis {...axisProps} width={32} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area type="monotone" dataKey="e4xx" stroke="var(--chart-5)" strokeWidth={1.5} fillOpacity={0.1} fill="var(--chart-5)" />
        <Area type="monotone" dataKey="e5xx" stroke="var(--destructive)" strokeWidth={2} fill="url(#fill-5xx)" />
      </AreaChart>
    </ChartContainer>
  )
}

export function ActiveUsersChart({ height = 260 }: { height?: number }) {
  const config: ChartConfig = { users: { label: "Active users", color: "var(--chart-4)" } }
  const [data, setData] = React.useState<any[]>([])

  React.useEffect(() => {
    let active = true
    async function load() {
      const res = await fetchActiveUsersOverTime()
      if (res && res.length > 0 && active) {
        setData(res)
      } else if (active) {
        setData(activeUsersData(24))
      }
    }
    load()
    const interval = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="fill-users" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-4)" stopOpacity={0.5} />
            <stop offset="95%" stopColor="var(--chart-4)" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="time" {...axisProps} minTickGap={40} />
        <YAxis {...axisProps} width={36} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area type="monotone" dataKey="users" stroke="var(--chart-4)" strokeWidth={2} fill="url(#fill-users)" />
      </AreaChart>
    </ChartContainer>
  )
}

export function SavingsChart({ height = 260 }: { height?: number }) {
  const config: ChartConfig = {
    baseline: { label: "Baseline", color: "var(--chart-5)" },
    optimized: { label: "Optimized", color: "var(--chart-1)" },
  }
  const [data, setData] = React.useState<any[]>([])

  React.useEffect(() => {
    let active = true
    async function load() {
      const cache = await fetchCachingStats()
      const over = await fetchOverview()
      if (cache && over && active) {
        const actualCost = over.total_cost_usd || 0.0
        const savedCost = cache.saved_cost_usd || 0.0
        const baselineCost = actualCost + savedCost
        
        setData([
          { week: "Prior Week", baseline: baselineCost * 0.9, optimized: baselineCost * 0.9 },
          { week: "Current Week", baseline: baselineCost, optimized: actualCost }
        ])
      } else if (active) {
        setData(savingsData(12))
      }
    }
    load()
    const interval = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="fill-opt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.5} />
            <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="week" {...axisProps} />
        <YAxis {...axisProps} width={44} tickFormatter={(v) => `$${v.toFixed(2)}`} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area type="monotone" dataKey="baseline" stroke="var(--chart-5)" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={0} />
        <Area type="monotone" dataKey="optimized" stroke="var(--chart-1)" strokeWidth={2} fill="url(#fill-opt)" />
      </AreaChart>
    </ChartContainer>
  )
}

export function GaugeChart({
  value,
  label,
  height = 200,
  color = "var(--chart-1)",
}: {
  value: number
  label?: string
  height?: number
  color?: string
}) {
  const config: ChartConfig = { value: { label: label ?? "Score", color } }
  const data = [{ name: "value", value, fill: color }]
  return (
    <ChartContainer config={config} className="mx-auto aspect-square" style={{ height }}>
      <RadialBarChart
        data={data}
        startAngle={90}
        endAngle={90 - (value / 100) * 360}
        innerRadius={70}
        outerRadius={100}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "var(--muted)" }} />
      </RadialBarChart>
    </ChartContainer>
  )
}
