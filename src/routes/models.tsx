import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DemoDataNotice, FieldRow, Panel, StatusBadge } from "@/components/industrial/primitives";
import { api } from "@/services/api";

export const Route = createFileRoute("/models")({
  head: () => ({
    meta: [
      { title: "AI Models — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Geometry engine, PatchCore anomaly model and YOLO11 defect detector with versions and evaluation metrics.",
      },
      { property: "og:title", content: "AI Models — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Model registry and evaluation metrics for the inspection pipeline.",
      },
    ],
  }),
  component: ModelsPage,
});

function ModelsPage() {
  const { data } = useQuery({ queryKey: ["models"], queryFn: api.getModels });

  const chartData = (data ?? []).map((m) => ({
    name: m.name,
    precision: Number((m.metrics.precision * 100).toFixed(1)),
    recall: Number((m.metrics.recall * 100).toFixed(1)),
    f1: Number((m.metrics.f1 * 100).toFixed(1)),
  }));

  return (
    <AppShell
      title="AI Models"
      subtitle="Inspection engines deployed on the vision station"
      actions={<DemoDataNotice />}
    >
      <div className="grid gap-3 xl:grid-cols-3">
        {(data ?? []).map((m) => (
          <Panel
            key={m.id}
            title={m.name}
            subtitle={m.technology}
            actions={<StatusBadge status={m.status} />}
          >
            <p className="text-sm text-muted-foreground">{m.purpose}</p>
            <div className="mt-3">
              <FieldRow label="Version" value={m.version} mono />
              <FieldRow label="Trained on" value={m.trainedOn} />
              <FieldRow label="Last trained" value={m.lastTrained} mono />
              <FieldRow label="Avg inference" value={`${m.metrics.avgInferenceMs} ms`} mono />
            </div>
            {m.classes && (
              <div className="mt-3">
                <div className="label-tech">Classes</div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {m.classes.map((c) => (
                    <span
                      key={c}
                      className="rounded-sm border border-border bg-secondary px-2 py-0.5 text-[11px]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <Button
              variant="outline"
              className="mt-3 w-full"
              onClick={() =>
                toast.info("Training job scheduled", {
                  description:
                    "Queued as a retraining job request. No training backend is connected in this prototype.",
                })
              }
            >
              Schedule retraining job
            </Button>
          </Panel>
        ))}
      </div>

      <Panel
        title="Model performance"
        subtitle="Offline evaluation metrics — not production guarantees"
        className="mt-3"
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Model</TableHead>
                <TableHead className="text-right">Precision</TableHead>
                <TableHead className="text-right">Recall</TableHead>
                <TableHead className="text-right">F1</TableHead>
                <TableHead className="text-right">mAP@50</TableHead>
                <TableHead className="text-right">mAP@50-95</TableHead>
                <TableHead className="text-right">AUROC</TableHead>
                <TableHead className="text-right">FAR</TableHead>
                <TableHead className="text-right">FRR</TableHead>
                <TableHead className="text-right">Inference</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="text-xs font-medium">{m.name}</TableCell>
                  <TableCell className="mono text-right text-xs">
                    {m.metrics.precision.toFixed(3)}
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {m.metrics.recall.toFixed(3)}
                  </TableCell>
                  <TableCell className="mono text-right text-xs">{m.metrics.f1.toFixed(3)}</TableCell>
                  <TableCell className="mono text-right text-xs">
                    {m.metrics.map50?.toFixed(3) ?? "—"}
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {m.metrics.map5095?.toFixed(3) ?? "—"}
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {m.metrics.auroc?.toFixed(3) ?? "—"}
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {(m.metrics.falseAcceptanceRate * 100).toFixed(1)}%
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {(m.metrics.falseRejectionRate * 100).toFixed(1)}%
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {m.metrics.avgInferenceMs} ms
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Panel>

      <Panel title="Precision / recall / F1 by model" className="mt-3">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid vertical={false} stroke="var(--color-border)" />
              <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} />
              <YAxis domain={[80, 100]} stroke="var(--color-muted-foreground)" fontSize={11} unit="%" />
              <Tooltip
                cursor={{ fill: "var(--color-accent)" }}
                contentStyle={{
                  background: "var(--color-popover)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 4,
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="precision" fill="var(--color-chart-1)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="recall" fill="var(--color-chart-2)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="f1" fill="var(--color-chart-3)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </AppShell>
  );
}
