import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText, Printer } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FieldRow,
  Panel,
  StatusBadge,
  DemoDataNotice,
} from "@/components/industrial/primitives";
import { ImageViewer, InspectionOverlays, defaultOverlays } from "@/components/industrial/ImageViewer";
import { api } from "@/services/api";
import { OPERATORS, batches, defectClasses, parts } from "@/mocks/data";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Generate and export heat-shield inspection reports filtered by part, batch, date range, result, defect and operator.",
      },
      { property: "og:title", content: "Reports — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Inspection report generation and CSV/PDF export.",
      },
    ],
  }),
  component: ReportsPage,
});

const ALL = "ALL";

function ReportsPage() {
  const [generated, setGenerated] = useState(false);
  const [part, setPart] = useState(ALL);
  const [batch, setBatch] = useState(ALL);
  const [result, setResult] = useState(ALL);
  const [defect, setDefect] = useState(ALL);
  const [operator, setOperator] = useState(ALL);
  const { data: current } = useQuery({
    queryKey: ["current-inspection"],
    queryFn: api.getCurrentInspection,
  });
  const { data: rows } = useQuery({
    queryKey: ["inspections", "report", part, batch, result, defect, operator],
    queryFn: () =>
      api.getInspections({
        partNumber: part,
        batchId: batch,
        result: result as never,
        defect,
        operator,
      }),
  });

  const exportCsv = () => {
    const header = "inspection_id,part,timestamp,result,defect,confidence,anomaly,operator\n";
    const body = (rows ?? [])
      .map(
        (i) =>
          `${i.id},${i.partNumber},${i.timestamp},${i.result},${i.defects[0]?.defectClass ?? ""},${i.confidence.toFixed(3)},${i.anomaly.score.toFixed(2)},${i.operator}`,
      )
      .join("\n");
    const url = URL.createObjectURL(new Blob([header + body], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "fitwel-inspection-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  return (
    <AppShell
      title="Reports"
      subtitle="Inspection reporting and traceability export"
      actions={<DemoDataNotice />}
    >
      <Panel title="Report filters" bodyClassName="p-3">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          {(
            [
              ["Part", part, setPart, [ALL, ...parts.map((p) => p.partNumber)]],
              ["Batch", batch, setBatch, [ALL, ...batches.map((b) => b.id)]],
              ["Result", result, setResult, [ALL, "PASS", "FAIL", "REVIEW"]],
              ["Defect", defect, setDefect, [ALL, "NONE", ...defectClasses.map((d) => d.name)]],
              ["Operator", operator, setOperator, [ALL, ...OPERATORS]],
            ] as const
          ).map(([label, value, setter, options]) => (
            <div key={label}>
              <Label className="label-tech">{label}</Label>
              <Select value={value} onValueChange={setter}>
                <SelectTrigger className="mt-1 h-8 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o === ALL ? "All" : o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          <div>
            <Label className="label-tech">Date range</Label>
            <div className="mt-1 flex gap-1">
              <Input type="date" className="h-8" />
              <Input type="date" className="h-8" />
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            className="gap-1.5"
            onClick={() => {
              void api.generateReport();
              setGenerated(true);
              toast.success("Report generated", { description: `${rows?.length ?? 0} records` });
            }}
          >
            <FileText className="size-3.5" /> Generate report
          </Button>
          <Button variant="outline" className="gap-1.5" onClick={() => window.print()}>
            <Printer className="size-3.5" /> Export PDF
          </Button>
          <Button variant="outline" className="gap-1.5" onClick={exportCsv}>
            <Download className="size-3.5" /> Export CSV
          </Button>
          <span className="mono ml-auto self-center text-xs text-muted-foreground">
            {rows?.length ?? 0} matching records
          </span>
        </div>
      </Panel>

      {generated && current && (
        <Panel
          title="Fitwel AI Inspection System — inspection report"
          subtitle="Generated from the current filter selection"
          className="mt-3"
        >
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
            <ImageViewer
              src={current.imageUrl}
              alt={`Report image for inspection ${current.id}`}
              className="aspect-[4/3] w-full"
            >
              <InspectionOverlays inspection={current} overlays={defaultOverlays} />
            </ImageViewer>
            <div>
              <FieldRow label="Inspection ID" value={current.id} mono />
              <FieldRow label="Part" value={`${current.partNumber} · ${current.camera}`} mono />
              <FieldRow label="Batch" value={current.batchId} mono />
              <FieldRow label="Inspection date" value={current.timestamp.slice(0, 10)} mono />
              <FieldRow label="Result" value={<StatusBadge status={current.result} />} />
              <FieldRow
                label="Defect location"
                value={current.defects[0]?.location ?? "—"}
              />
              <FieldRow label="Geometry" value={<StatusBadge status={current.geometry.result} />} />
              <FieldRow
                label="YOLO"
                value={
                  current.defects[0]
                    ? `${current.defects[0].defectClass} ${(current.defects[0].confidence * 100).toFixed(1)}%`
                    : "No defect"
                }
                mono
              />
              <FieldRow
                label="PatchCore"
                value={`${current.anomaly.score.toFixed(2)} / ${current.anomaly.threshold.toFixed(2)}`}
                mono
              />
              <FieldRow label="Operator review" value="Pending" />
              <FieldRow label="Model versions" value={`Geo 1.2 · PC 1.4 · YOLO 2.1`} mono />
              <FieldRow label="Inspection time" value={`${current.inspectionTime} s`} mono />
            </div>
          </div>
          <p className="mt-3 rounded-sm border border-border bg-panel p-3 text-sm">
            <span className="label-tech block">Decision fusion</span>
            {current.fusion.reason}
          </p>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Inspection result based on configured inspection criteria. This report is an
            inspection aid and does not replace Fitwel's validated quality specification.
          </p>
        </Panel>
      )}
    </AppShell>
  );
}
