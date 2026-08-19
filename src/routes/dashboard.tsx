import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import {
  DemoDataNotice,
  FieldRow,
  KpiCard,
  Panel,
  StatusBadge,
} from "@/components/industrial/primitives";
import {
  ImageViewer,
  InspectionOverlays,
  defaultOverlays,
} from "@/components/industrial/ImageViewer";
import { InspectionPipeline, buildStages } from "@/components/industrial/InspectionPipeline";
import { api } from "@/services/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Inspection Overview — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Real-time quality monitoring dashboard for automotive heat-shield inspection: pass rate, defect distribution and live inspection status.",
      },
      { property: "og:title", content: "Inspection Overview — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Real-time quality monitoring for automotive heat-shield components.",
      },
    ],
  }),
  component: DashboardPage,
});

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-chart-6)",
];

function DashboardPage() {
  const navigate = useNavigate();
  const { data } = useQuery({ queryKey: ["dashboard"], queryFn: api.getDashboard });
  const { data: current } = useQuery({
    queryKey: ["current-inspection"],
    queryFn: api.getCurrentInspection,
  });
  const { data: recent } = useQuery({
    queryKey: ["inspections", "recent"],
    queryFn: () => api.getInspections(),
  });

  return (
    <AppShell
      title="Inspection Overview"
      subtitle="Real-time quality monitoring for automotive heat-shield components"
      actions={<DemoDataNotice />}
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total inspected" value={data?.totalInspected.toLocaleString() ?? "—"} tone="info" />
        <KpiCard label="Passed" value={data?.passed.toLocaleString() ?? "—"} tone="pass" />
        <KpiCard label="Failed" value={data?.failed ?? "—"} tone="fail" />
        <KpiCard label="Review required" value={data?.reviewRequired ?? "—"} tone="review" />
        <KpiCard label="Pass rate" value={data ? data.passRate.toFixed(2) : "—"} unit="%" tone="pass" />
        <KpiCard
          label="Avg inspection time"
          value={data?.avgInspectionTime.toFixed(2) ?? "—"}
          unit="s"
          tone="info"
        />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-3">
        <Panel
          title="Current inspection"
          subtitle={current ? `${current.id} · ${current.camera}` : undefined}
          className="xl:col-span-2"
          actions={current && <StatusBadge status={current.result} />}
        >
          {current && (
            <>
              <ImageViewer
                src={current.imageUrl}
                alt={`Heat shield ${current.partNumber} under inspection`}
                className="aspect-[4/3] w-full"
                priority
              >
                <InspectionOverlays
                  inspection={current}
                  overlays={{ ...defaultOverlays, heatmap: true }}
                />
              </ImageViewer>
              <div className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                <FieldRow label="Part" value={current.partNumber} mono />
                <FieldRow label="Inspection ID" value={current.id} mono />
                <FieldRow label="Result" value={<StatusBadge status={current.result} />} />
                <FieldRow
                  label="Defect"
                  value={current.defects[0]?.defectClass.toUpperCase() ?? "NONE"}
                />
                <FieldRow
                  label="Confidence"
                  value={`${(current.confidence * 100).toFixed(1)}%`}
                  mono
                />
                <FieldRow label="Anomaly score" value={current.anomaly.score.toFixed(2)} mono />
                <FieldRow label="Geometry" value={<StatusBadge status={current.geometry.result} />} />
                <FieldRow label="Operator" value={current.operator} />
                <FieldRow label="Inspection time" value={`${current.inspectionTime} s`} mono />
              </div>
            </>
          )}
        </Panel>

        <div className="space-y-3">
          <Panel title="Inspection pipeline" subtitle="Last completed cycle">
            <InspectionPipeline stages={buildStages(7, ["result"])} orientation="vertical" />
          </Panel>
          <Panel title="Defect distribution" subtitle="Share of failed inspections">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.defectDistribution ?? []} layout="vertical" margin={{ left: 8 }}>
                  <CartesianGrid horizontal={false} stroke="var(--color-border)" />
                  <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={11} unit="%" />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={104}
                    stroke="var(--color-muted-foreground)"
                    fontSize={11}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--color-accent)" }}
                    contentStyle={{
                      background: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 4,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="value" unit="%" radius={[0, 2, 2, 0]}>
                    {(data?.defectDistribution ?? []).map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      </div>

      <Panel title="Recent inspections" className="mt-3" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Inspection ID</TableHead>
                <TableHead>Part</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Defect</TableHead>
                <TableHead className="text-right">Confidence</TableHead>
                <TableHead className="text-right">Duration</TableHead>
                <TableHead>Operator</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(recent ?? []).slice(0, 10).map((i) => (
                <TableRow
                  key={i.id}
                  className="cursor-pointer"
                  onClick={() => void navigate({ to: "/history/$id", params: { id: i.id } })}
                >
                  <TableCell className="mono text-xs">{i.id}</TableCell>
                  <TableCell className="mono text-xs">{i.partNumber}</TableCell>
                  <TableCell className="mono text-xs text-muted-foreground">
                    {i.timestamp.slice(0, 16).replace("T", " ")}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={i.result} />
                  </TableCell>
                  <TableCell className="text-xs">
                    {i.defects[0]?.defectClass ?? "—"}
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {(i.confidence * 100).toFixed(1)}%
                  </TableCell>
                  <TableCell className="mono text-right text-xs">{i.inspectionTime}s</TableCell>
                  <TableCell className="text-xs">{i.operator}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Panel>
    </AppShell>
  );
}
