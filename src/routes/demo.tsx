import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FieldRow, OutcomeBanner, Panel, StatusBadge } from "@/components/industrial/primitives";
import { ImageViewer, InspectionOverlays, defaultOverlays } from "@/components/industrial/ImageViewer";
import { DecisionFusionPanel } from "@/components/industrial/ResultPanels";
import { InspectionPipeline, buildStages } from "@/components/industrial/InspectionPipeline";
import { api } from "@/services/api";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Demo Mode — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Predefined inspection scenarios — good part, scratch, missing hole, unknown anomaly and geometry deformation — for system demonstration.",
      },
      { property: "og:title", content: "Demo Mode — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Switch between predefined heat-shield inspection scenarios.",
      },
    ],
  }),
  component: DemoPage,
});

const scenarios = api.getDemoScenarios();

function DemoPage() {
  const [id, setId] = useState(scenarios[0]!.id);
  const scenario = scenarios.find((s) => s.id === id)!;
  const inspection = scenario.inspection;

  return (
    <AppShell
      title="Demo Mode"
      subtitle="Predefined scenarios for system demonstration and validation walkthroughs"
      actions={
        <Button asChild size="sm" variant="outline">
          <Link to="/live">Run in live inspection</Link>
        </Button>
      }
    >
      <div className="grid gap-2 md:grid-cols-3 xl:grid-cols-5">
        {scenarios.map((s) => (
          <button
            key={s.id}
            onClick={() => setId(s.id)}
            className={cn(
              "rounded-sm border p-3 text-left transition-colors",
              s.id === id
                ? "border-info bg-info-muted"
                : "border-border bg-card hover:bg-accent",
            )}
          >
            <div className="text-[13px] font-semibold">{s.label}</div>
            <StatusBadge status={s.inspection.result} className="mt-2" />
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <Panel title="Scenario image" subtitle={inspection.id}>
          <ImageViewer
            src={inspection.imageUrl}
            alt={`Demo scenario ${scenario.label}`}
            className="aspect-[4/3] w-full"
            priority
          >
            <InspectionOverlays
              inspection={inspection}
              overlays={{ ...defaultOverlays, heatmap: true }}
            />
          </ImageViewer>
          <div className="mt-3">
            <InspectionPipeline
              stages={buildStages(7, inspection.result === "PASS" ? [] : ["result"])}
            />
          </div>
        </Panel>

        <div className="space-y-3">
          <Panel title="Expected outcome">
            <OutcomeBanner outcome={inspection.result} headline={inspection.fusion.reason} />
            <div className="mt-3">
              <FieldRow label="Part" value={inspection.partNumber} mono />
              <FieldRow label="Geometry" value={<StatusBadge status={inspection.geometry.result} />} />
              <FieldRow label="Anomaly score" value={inspection.anomaly.score.toFixed(2)} mono />
              <FieldRow
                label="Defect"
                value={inspection.defects[0]?.defectClass ?? "None detected"}
              />
              <FieldRow
                label="Confidence"
                value={`${(inspection.confidence * 100).toFixed(1)}%`}
                mono
              />
            </div>
          </Panel>
          <DecisionFusionPanel inspection={inspection} />
        </div>
      </div>
    </AppShell>
  );
}
