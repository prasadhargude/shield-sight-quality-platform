import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DemoDataNotice, FieldRow, KpiCard, Panel } from "@/components/industrial/primitives";
import { api } from "@/services/api";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Quality Analytics — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Manufacturing quality analytics: pass/fail trends, defect distribution, part-wise failure rates and batch quality for heat-shield production.",
      },
      { property: "og:title", content: "Quality Analytics — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Defect trends, batch quality and failure-rate analytics.",
      },
    ],
  }),
  component: AnalyticsPage,
});

const tooltipStyle = {
  background: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: 4,
  fontSize: 12,
};
const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-chart-6)",
];

function AnalyticsPage() {
  const [range, setRange] = useState("7d");
  const [batchId, setBatchId] = useState("B-2026-0812");
  const { data } = useQuery({ queryKey: ["dashboard"], queryFn: api.getDashboard });
  const { data: batches } = useQuery({ queryKey: ["batches"], queryFn: api.getBatches });
  const batch = batches?.find((b) => b.id === batchId);

  const partFailure = [
    { name: "HS-001", rate: 3.2 },
    { name: "HS-002", rate: 5.1 },
    { name: "HS-003", rate: 2.4 },
  ];

  return (
    <AppShell
      title="Quality Analytics"
      subtitle="Inspection performance and defect trends across production"
      actions={
        <div className="flex items-center gap-2">
          {["today", "7d", "30d", "custom"].map((r) => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? "default" : "outline"}
              onClick={() => setRange(r)}
            >
              {r === "today" ? "Today" : r === "custom" ? "Custom" : r.toUpperCase()}
            </Button>
          ))}
          <DemoDataNotice />
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total inspections" value={data?.totalInspected.toLocaleString() ?? "—"} tone="info" />
        <KpiCard label="Pass rate" value={data?.passRate.toFixed(2) ?? "—"} unit="%" tone="pass" />
        <KpiCard label="Fail rate" value="4.48" unit="%" tone="fail" />
        <KpiCard label="Review rate" value="0.96" unit="%" tone="review" />
        <KpiCard label="Avg inspection time" value="0.48" unit="s" tone="info" />
        <KpiCard label="Defects / 1000 parts" value="44.8" tone="fail" />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <Panel title="Defects over time" subtitle="Inspections vs failures per day">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.trend ?? []}>
                <CartesianGrid stroke="var(--color-border)" />
                <XAxis dataKey="date" stroke="var(--color-muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="inspections"
                  stroke="var(--color-chart-1)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="failures"
                  stroke="var(--color-chart-4)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Defect distribution">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.defectDistribution ?? []}>
                <CartesianGrid vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={10} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} unit="%" />
                <Tooltip cursor={{ fill: "var(--color-accent)" }} contentStyle={tooltipStyle} />
                <Bar dataKey="value" unit="%" radius={[2, 2, 0, 0]}>
                  {(data?.defectDistribution ?? []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Pass vs fail">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: "Pass", value: data?.passed ?? 0 },
                    { name: "Fail", value: data?.failed ?? 0 },
                    { name: "Review", value: data?.reviewRequired ?? 0 },
                  ]}
                  dataKey="value"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  <Cell fill="var(--color-pass)" />
                  <Cell fill="var(--color-fail)" />
                  <Cell fill="var(--color-review)" />
                </Pie>
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Part-wise failure rate">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={partFailure}>
                <CartesianGrid vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} unit="%" />
                <Tooltip cursor={{ fill: "var(--color-accent)" }} contentStyle={tooltipStyle} />
                <Bar dataKey="rate" unit="%" fill="var(--color-chart-4)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Batch-wise quality">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={batches ?? []}>
                <CartesianGrid vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="id" stroke="var(--color-muted-foreground)" fontSize={10} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                <Tooltip cursor={{ fill: "var(--color-accent)" }} contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="passed" stackId="a" fill="var(--color-pass)" />
                <Bar dataKey="failed" stackId="a" fill="var(--color-fail)" />
                <Bar dataKey="review" stackId="a" fill="var(--color-review)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Top defect categories">
          <ol className="space-y-2">
            {(data?.defectDistribution ?? []).map((d, i) => (
              <li key={d.name} className="flex items-center gap-3">
                <span className="mono w-6 text-sm text-muted-foreground">{i + 1}</span>
                <span className="w-36 text-sm">{d.name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-sm bg-secondary">
                  <div
                    className="h-full"
                    style={{ width: `${d.value * 3}%`, background: COLORS[i % COLORS.length] }}
                  />
                </div>
                <span className="mono w-10 text-right text-sm">{d.value}%</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <Panel title="Quality trend" subtitle={`Range: ${range.toUpperCase()}`} bodyClassName="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Inspections</TableHead>
                <TableHead className="text-right">Failures</TableHead>
                <TableHead className="text-right">Failure rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.trend ?? []).map((t) => (
                <TableRow key={t.date}>
                  <TableCell className="mono text-xs">{t.date}</TableCell>
                  <TableCell className="mono text-right text-xs">{t.inspections}</TableCell>
                  <TableCell className="mono text-right text-xs">{t.failures}</TableCell>
                  <TableCell className="mono text-right text-xs">
                    {((t.failures / t.inspections) * 100).toFixed(2)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>

        <Panel
          title="Batch analysis"
          actions={
            <Select value={batchId} onValueChange={setBatchId}>
              <SelectTrigger className="h-8 w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(batches ?? []).map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        >
          {batch && (
            <div className="grid gap-x-6 sm:grid-cols-2">
              <FieldRow label="Batch ID" value={batch.id} mono />
              <FieldRow label="Production date" value={batch.productionDate} mono />
              <FieldRow label="Part" value={batch.partNumber} mono />
              <FieldRow label="Total parts" value={batch.total} mono />
              <FieldRow label="Passed" value={batch.passed} mono />
              <FieldRow label="Failed" value={batch.failed} mono />
              <FieldRow label="Defect rate" value={`${batch.defectRate}%`} mono />
              <FieldRow label="Most common defect" value={batch.topDefect} />
              <FieldRow label="Avg inspection time" value={`${batch.avgInspectionTime} s`} mono />
            </div>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
