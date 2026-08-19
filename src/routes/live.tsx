import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Play, RotateCcw, Square } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FieldRow,
  OutcomeBanner,
  Panel,
  StatusBadge,
} from "@/components/industrial/primitives";
import {
  ImageViewer,
  InspectionOverlays,
  defaultOverlays,
  type OverlayToggles,
} from "@/components/industrial/ImageViewer";
import {
  InspectionPipeline,
  PIPELINE_STAGES,
  buildStages,
} from "@/components/industrial/InspectionPipeline";
import {
  AnomalyPanel,
  DecisionFusionPanel,
  GeometryResultPanel,
  YoloPanel,
} from "@/components/industrial/ResultPanels";
import { api } from "@/services/api";
import { parts } from "@/mocks/data";
import type { Inspection } from "@/types/inspection";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Inspection — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Operate the heat-shield vision station: capture, geometry check, anomaly detection, defect classification and explainable pass/fail decision.",
      },
      { property: "og:title", content: "Live Inspection — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Industrial vision inspection console with layered image overlays.",
      },
    ],
  }),
  component: LiveInspectionPage,
});

const scenarios = api.getDemoScenarios();

function LiveInspectionPage() {
  const navigate = useNavigate();
  const [scenarioId, setScenarioId] = useState(scenarios[1]!.id);
  const [camera, setCamera] = useState("Camera 01");
  const [mode, setMode] = useState("AUTOMATIC");
  const [overlays, setOverlays] = useState<OverlayToggles>(defaultOverlays);
  const [stageIndex, setStageIndex] = useState(-1);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Inspection | null>(null);
  const [reviewReason, setReviewReason] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const start = async () => {
    clearTimers();
    setResult(null);
    setRunning(true);
    setStageIndex(0);
    const inspection = await api.startInspection(scenarioId);
    PIPELINE_STAGES.forEach((_, i) => {
      timers.current.push(
        setTimeout(() => {
          setStageIndex(i + 1);
          if (i === PIPELINE_STAGES.length - 1) {
            setRunning(false);
            setResult(inspection);
          }
        }, 320 * (i + 1)),
      );
    });
  };

  const stop = () => {
    clearTimers();
    setRunning(false);
  };

  const reset = () => {
    clearTimers();
    setRunning(false);
    setResult(null);
    setStageIndex(-1);
    setReviewReason("");
  };

  const failedKeys =
    result && result.result !== "PASS"
      ? [
          ...(result.fusion.geometryStatus === "FAIL" ? ["geometry"] : []),
          ...(result.fusion.anomalyStatus === "FAIL" ? ["patchcore"] : []),
          ...(result.fusion.defectStatus === "FAIL" ? ["yolo"] : []),
          "fusion",
          "result",
        ]
      : [];

  const stages = buildStages(running ? stageIndex : result ? 7 : stageIndex, failedKeys);
  const activeMessage = running ? PIPELINE_STAGES[Math.min(stageIndex, 6)]!.message : null;
  const preview = result ?? scenarios.find((s) => s.id === scenarioId)!.inspection;

  return (
    <AppShell
      title="Live Inspection"
      subtitle="Camera → preprocessing → geometry → PatchCore → YOLO → fusion → result"
      actions={
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <Label className="label-tech">Part</Label>
            <Select
              value={scenarios.find((s) => s.id === scenarioId)!.inspection.partId}
              onValueChange={() => undefined}
            >
              <SelectTrigger className="mt-1 h-8 w-32" disabled>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {parts.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.partNumber}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="label-tech">Camera</Label>
            <Select value={camera} onValueChange={setCamera}>
              <SelectTrigger className="mt-1 h-8 w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Camera 01">Camera 01</SelectItem>
                <SelectItem value="Camera 02">Camera 02</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="label-tech">Mode</Label>
            <Select value={mode} onValueChange={setMode}>
              <SelectTrigger className="mt-1 h-8 w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AUTOMATIC">Automatic</SelectItem>
                <SelectItem value="MANUAL">Manual</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="label-tech">Demo scenario</Label>
            <Select value={scenarioId} onValueChange={setScenarioId}>
              <SelectTrigger className="mt-1 h-8 w-60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {scenarios.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => void start()} disabled={running} className="gap-1.5">
            <Play className="size-3.5" /> Start inspection
          </Button>
          <Button variant="outline" onClick={stop} disabled={!running} className="gap-1.5">
            <Square className="size-3.5" /> Stop
          </Button>
          <Button variant="ghost" onClick={reset} className="gap-1.5">
            <RotateCcw className="size-3.5" /> Reset
          </Button>
        </div>
      }
    >
      <p className="mb-3 rounded-sm border border-info/30 bg-info-muted px-3 py-2 text-xs text-info lg:hidden">
        The live inspection station is optimised for a desktop or industrial monitor. Some
        controls are compressed on this screen size.
      </p>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(340px,1fr)]">
        <div className="space-y-3">
          <Panel
            title="Inspection station"
            subtitle={`${camera} · ${mode} · profile ${preview.partNumber}`}
            bodyClassName="p-3"
            actions={
              <div className="flex flex-wrap items-center gap-3">
                {(
                  [
                    ["geometry", "Geometry regions"],
                    ["yolo", "YOLO boxes"],
                    ["heatmap", "Anomaly heatmap"],
                    ["final", "Final overlay"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-1.5 text-[11px]">
                    <Switch
                      checked={overlays[key]}
                      onCheckedChange={(v) => setOverlays((o) => ({ ...o, [key]: v }))}
                      aria-label={label}
                    />
                    {label}
                  </label>
                ))}
              </div>
            }
          >
            <ImageViewer
              src={preview.imageUrl}
              alt={`Heat shield ${preview.partNumber} in inspection fixture`}
              className="aspect-[4/3] w-full"
              priority
            >
              {(result || !running) && (
                <InspectionOverlays inspection={preview} overlays={overlays} />
              )}
              {running && (
                <div className="absolute inset-0 flex items-end bg-background/40">
                  <div className="w-full border-t border-info/50 bg-background/85 px-3 py-2">
                    <span className="mono text-xs text-info">{activeMessage}</span>
                  </div>
                </div>
              )}
            </ImageViewer>
          </Panel>

          <Panel title="Pipeline">
            <InspectionPipeline stages={stages} />
          </Panel>

          {result && <DecisionFusionPanel inspection={result} />}
        </div>

        <div className="space-y-3">
          {result ? (
            <>
              <Panel title="Final result">
                <OutcomeBanner
                  outcome={result.result}
                  headline={
                    result.result === "PASS"
                      ? "All configured inspection criteria satisfied."
                      : result.result === "FAIL"
                        ? `${result.defects.length || 1} issue detected`
                        : "AI confidence below automatic decision threshold."
                  }
                  detail={result.fusion.reason}
                />
                <div className="mt-3 grid grid-cols-2 gap-x-4">
                  <FieldRow label="Inspection ID" value={result.id} mono />
                  <FieldRow label="Part" value={result.partNumber} mono />
                  <FieldRow
                    label="Confidence"
                    value={`${(result.confidence * 100).toFixed(1)}%`}
                    mono
                  />
                  <FieldRow label="Duration" value={`${result.inspectionTime} s`} mono />
                  <FieldRow label="Model" value={result.modelVersion} mono />
                  <FieldRow label="Geometry" value={<StatusBadge status={result.geometry.result} />} />
                </div>

                {result.result === "PASS" && (
                  <Button
                    className="mt-3 w-full"
                    onClick={() => {
                      void api.saveInspectionResult(result.id);
                      toast.success("Inspection saved", { description: result.id });
                    }}
                  >
                    Save inspection
                  </Button>
                )}

                {result.result === "FAIL" && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    <Button
                      variant="outline"
                      onClick={() =>
                        void navigate({ to: "/history/$id", params: { id: result.id } })
                      }
                    >
                      View details
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => toast.info("Marked for quality review")}
                    >
                      Mark for review
                    </Button>
                    <Button onClick={() => void navigate({ to: "/reports" })}>
                      Generate report
                    </Button>
                  </div>
                )}

                {result.result === "REVIEW" && (
                  <div className="mt-3 space-y-2">
                    <Label htmlFor="reason" className="label-tech">
                      Review reason
                    </Label>
                    <Textarea
                      id="reason"
                      rows={2}
                      value={reviewReason}
                      onChange={(e) => setReviewReason(e.target.value)}
                      placeholder="Describe what you observed on the component…"
                    />
                    <div className="grid gap-2 sm:grid-cols-3">
                      <Button
                        variant="outline"
                        onClick={() => {
                          void api.submitReview(result.id, "PASS", reviewReason);
                          toast.success("Accepted as pass — sample stored for retraining set");
                        }}
                      >
                        Accept as pass
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          void api.submitReview(result.id, "DEFECT", reviewReason);
                          toast.success("Defect confirmed — added to reviewed dataset");
                        }}
                      >
                        Confirm defect
                      </Button>
                      <Button onClick={() => void start()}>Reinspect</Button>
                    </div>
                  </div>
                )}
              </Panel>

              <GeometryResultPanel inspection={result} />
              <AnomalyPanel inspection={result} />
              <YoloPanel inspection={result} />
            </>
          ) : (
            <Panel title="Final result">
              <div className="rounded-sm border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                {running
                  ? activeMessage
                  : "Station idle. Select a part and press START INSPECTION."}
              </div>
            </Panel>
          )}
        </div>
      </div>
    </AppShell>
  );
}
