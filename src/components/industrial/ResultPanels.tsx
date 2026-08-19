import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AnomalyScore,
  ConfidenceBar,
  FieldRow,
  Panel,
  StatusBadge,
} from "@/components/industrial/primitives";
import type { Inspection } from "@/types/inspection";

export function GeometryResultPanel({ inspection }: { inspection: Inspection }) {
  const g = inspection.geometry;
  return (
    <Panel title="Geometry inspection" actions={<StatusBadge status={g.result} />}>
      <ul className="space-y-1.5">
        {g.checks.map((c) => (
          <li key={c.label} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2">
              {c.status === "PASS" ? (
                <Check className="size-3.5 text-pass" aria-hidden />
              ) : (
                <X className="size-3.5 text-fail" aria-hidden />
              )}
              <span className={cn(c.status !== "PASS" && "text-fail")}>{c.label}</span>
            </span>
            <span className="mono text-xs text-muted-foreground">{c.detail}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 grid grid-cols-2 gap-x-4">
        <FieldRow label="Holes" value={`${g.holeCount} / ${g.expectedHoleCount}`} mono />
        <FieldRow label="Contour" value={g.contourScore.toFixed(3)} mono />
      </div>
    </Panel>
  );
}

export function AnomalyPanel({ inspection }: { inspection: Inspection }) {
  const a = inspection.anomaly;
  return (
    <Panel title="Anomaly detection" subtitle="PatchCore — unknown surface anomalies">
      <AnomalyScore score={a.score} threshold={a.threshold} status={a.result} />
    </Panel>
  );
}

export function YoloPanel({ inspection }: { inspection: Inspection }) {
  const d = inspection.defects[0];
  return (
    <Panel
      title="Known defect detection"
      subtitle="YOLO11"
      actions={<StatusBadge status={d ? (d.confidence >= 0.7 ? "FAIL" : "WARN") : "PASS"} />}
    >
      {d ? (
        <div className="space-y-3">
          <FieldRow label="Defect" value={d.defectClass} />
          <ConfidenceBar value={d.confidence} threshold={0.7} />
          <FieldRow label="Severity" value={d.severity} mono />
          <FieldRow label="Location" value={d.location} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No known defect classes detected.</p>
      )}
    </Panel>
  );
}

export function DecisionFusionPanel({ inspection }: { inspection: Inspection }) {
  const f = inspection.fusion;
  return (
    <Panel title="Decision fusion" subtitle="Why the system reached this result">
      <div className="grid grid-cols-4 gap-2">
        {[
          ["Geometry", f.geometryStatus],
          ["PatchCore", f.anomalyStatus],
          ["YOLO", f.defectStatus],
          ["Final", f.finalStatus],
        ].map(([label, status]) => (
          <div key={label} className="rounded-sm border border-border bg-panel p-2 text-center">
            <div className="label-tech">{label}</div>
            <StatusBadge status={status as string} className="mt-1" icon={false} />
          </div>
        ))}
      </div>
      <p className="mt-3 rounded-sm border border-border bg-panel p-3 text-sm">{f.reason}</p>
      <p className="mt-2 text-[11px] text-muted-foreground">
        Result derived from the configured inspection criteria for this part profile.
      </p>
    </Panel>
  );
}
