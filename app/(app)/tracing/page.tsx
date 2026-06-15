"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Boxes, Cpu, Wrench, Database, Hash, ChevronRight } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { traces as seedTraces, spanKindColor, type Trace, type Span, type Provider } from "@/lib/mock-data"
import { fetchWorkflows } from "@/lib/api"

const kindIcon = {
  agent: Boxes,
  llm: Cpu,
  tool: Wrench,
  retrieval: Database,
  embedding: Hash,
} as const

function mapKind(kind: string): Span["kind"] {
  const k = kind.toLowerCase()
  if (k === "retriever" || k === "retrieval") return "retrieval"
  if (k === "guard" || k === "agent") return "agent"
  if (k === "tool") return "tool"
  if (k === "embedding") return "embedding"
  return "llm"
}

export default function TracingPage() {
  const [traces, setTraces] = React.useState<Trace[]>(seedTraces)
  const [active, setActive] = React.useState<Trace>(seedTraces[0])
  const [selectedSpan, setSelectedSpan] = React.useState<Span | null>(seedTraces[0].spans[1])

  React.useEffect(() => {
    let isMounted = true
    async function load() {
      const res = await fetchWorkflows()
      if (res && res.length > 0 && isMounted) {
        const mapped: Trace[] = res.map((w: any, idx: number) => {
          const totalMs = w.latency_ms || 1000
          let currentStart = 0;
          const spans: Span[] = w.spans?.length
            ? w.spans.map((s: any, i: number) => {
                const startOffset = currentStart;
                currentStart += s.latency_ms || 0;
                return {
                  id: `s${i}`,
                  name: s.name || `span-${i}`,
                  kind: mapKind(s.kind || "llm"),
                  start: Math.round(startOffset),
                  duration: s.latency_ms || 10,
                  depth: s.name?.includes("LLM") || s.name?.includes("Guard") ? 1 : 0,
                  status: "ok" as const,
                  tokens: (s.input_tokens || 0) + (s.output_tokens || 0),
                  cost: 0,
                  model: w.model,
                };
              })
            : [
                {
                  id: "s0",
                  name: "llm.call",
                  kind: "llm" as const,
                  start: 0,
                  duration: totalMs,
                  depth: 0,
                  status: "ok" as const,
                  tokens: 0,
                  cost: w.cost || 0,
                  model: w.model,
                },
              ]
          const provider: Provider = w.model?.includes("gpt")
            ? "OpenAI"
            : w.model?.includes("gemini")
              ? "Gemini"
              : "Claude"
          return {
            id: w.id || `trace-${idx}`,
            name: w.prompt?.slice(0, 40) || `Workflow ${idx + 1}`,
            user: "user",
            total: totalMs,
            status: "ok" as const,
            spans,
            tokens: spans.reduce((s: number, sp: Span) => s + (sp.tokens || 0), 0),
            cost: w.cost || 0,
            time: new Date(w.created_at).toLocaleTimeString(),
            model: provider,
          }
        })
        setTraces(mapped)
        setActive(mapped[0])
        setSelectedSpan(mapped[0].spans[0] || null)
      }
    }
    load()
    return () => { isMounted = false }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tracing"
        description="Distributed traces across agents, tools, retrievals and model calls."
        badge="Span Explorer"
      />

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* Trace list */}
        <Panel title="Recent traces" className="h-fit">
          <div className="flex flex-col gap-1">
            {traces.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setActive(t)
                  setSelectedSpan(t.spans[1])
                }}
                className={cn(
                  "flex flex-col gap-1 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:bg-muted/60",
                  active.id === t.id && "border-border bg-muted/70",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{t.name}</span>
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      t.status === "ok" ? "bg-success" : "bg-destructive",
                    )}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-mono">{t.id}</span>
                  <span className="tabular-nums">{t.total}ms</span>
                </div>
              </button>
            ))}
          </div>
        </Panel>

        {/* Waterfall + detail */}
        <div className="flex flex-col gap-4">
          <Panel
            title={active.name}
            description={`${active.id} · ${active.user} · ${active.tokens.toLocaleString()} tokens · $${active.cost.toFixed(4)}`}
            action={
              <Badge variant={active.status === "ok" ? "secondary" : "destructive"}>
                {active.status === "ok" ? "Healthy" : "Error"}
              </Badge>
            }
          >
            <div className="flex flex-col gap-1.5">
              {/* time axis */}
              <div className="mb-1 flex justify-between px-[200px] text-[10px] text-muted-foreground">
                <span>0ms</span>
                <span>{Math.round(active.total / 2)}ms</span>
                <span>{active.total}ms</span>
              </div>
              {active.spans.map((span, i) => {
                const Icon = kindIcon[span.kind]
                const leftPct = (span.start / active.total) * 100
                const widthPct = (span.duration / active.total) * 100
                return (
                  <motion.button
                    key={span.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedSpan(span)}
                    className={cn(
                      "group grid grid-cols-[200px_1fr] items-center gap-2 rounded-md py-1 pr-2 transition-colors hover:bg-muted/50",
                      selectedSpan?.id === span.id && "bg-muted/70",
                    )}
                  >
                    <div
                      className="flex items-center gap-1.5 overflow-hidden text-left"
                      style={{ paddingLeft: span.depth * 14 }}
                    >
                      <Icon className="size-3.5 shrink-0" style={{ color: spanKindColor[span.kind] }} />
                      <span className="truncate font-mono text-xs">{span.name}</span>
                    </div>
                    <div className="relative h-5">
                      <div
                        className="absolute top-1/2 h-4 -translate-y-1/2 rounded-[4px]"
                        style={{
                          left: `${leftPct}%`,
                          width: `${Math.max(widthPct, 1.5)}%`,
                          backgroundColor: span.status === "error" ? "var(--destructive)" : spanKindColor[span.kind],
                          opacity: span.status === "error" ? 0.9 : 0.75,
                        }}
                      />
                      <span
                        className="absolute top-1/2 -translate-y-1/2 text-[10px] tabular-nums text-muted-foreground"
                        style={{ left: `calc(${leftPct + Math.max(widthPct, 1.5)}% + 6px)` }}
                      >
                        {span.duration}ms
                      </span>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </Panel>

          {selectedSpan && (
            <Panel title="Span detail" description={selectedSpan.name}>
              <div className="grid gap-4 sm:grid-cols-2">
                <DetailRow label="Kind" value={selectedSpan.kind} />
                <DetailRow label="Status" value={selectedSpan.status === "ok" ? "OK" : "Error"} />
                <DetailRow label="Duration" value={`${selectedSpan.duration}ms`} />
                <DetailRow label="Start offset" value={`${selectedSpan.start}ms`} />
                {selectedSpan.model && <DetailRow label="Model" value={selectedSpan.model} />}
                {selectedSpan.tokens !== undefined && (
                  <DetailRow label="Tokens" value={selectedSpan.tokens.toLocaleString()} />
                )}
                {selectedSpan.cost !== undefined && (
                  <DetailRow label="Cost" value={`$${selectedSpan.cost.toFixed(4)}`} />
                )}
              </div>
              <div className="mt-4 rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs text-muted-foreground">
                <div className="flex items-center gap-1 text-foreground">
                  <ChevronRight className="size-3" /> attributes
                </div>
                <pre className="mt-2 whitespace-pre-wrap leading-relaxed">{`{
  "span.id": "${selectedSpan.id}",
  "service.name": "neuralyze-agent",
  "input.tokens": ${selectedSpan.tokens ?? 0},
  "retry.count": 0
}`}</pre>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium capitalize tabular-nums">{value}</span>
    </div>
  )
}
