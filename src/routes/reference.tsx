import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldRow, OutcomeBanner, Panel, StatusBadge } from "@/components/industrial/primitives";
import {
  GeometryMarkers,
  ImageViewer,
  InspectionOverlays,
} from "@/components/industrial/ImageViewer";
import { api } from "@/services/api";
import { parts } from "@/mocks/data";

export const Route = createFileRoute("/reference")({
  head: () => ({
    meta: [
      { title: "Reference Inspection — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Side-by-side reference versus captured heat shield with expected and detected contours, hole positions and deviation readout.",
      },
      { property: "og:title", content: "Reference Inspection — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Golden-sample and CAD comparison for geometric verification.",
      },
    ],
  }),
  component: ReferencePage,
});

const scenarios = api.getDemoScenarios();

function ReferencePage() {
  const [scenarioId, setScenarioId] = useState(scenarios[4]!.id);
  const [showHoles, setShowHoles] = useState(true);
  const [showContour, setShowContour] = useState(true);
  const inspection = scenarios.find((s) => s.id === scenarioId)!.inspection;
  const part = parts.find((p) => p.id === inspection.partId) ?? parts[0]!;
  const missing =
    inspection.geometry.holeCount < inspection.geometry.expectedHoleCount ? ["H4"] : [];

  return (
    <AppShell
      title="Reference Inspection"
      subtitle="Golden sample / CAD reference compared against the captured component"
      actions={
        <div className="flex items-end gap-3">
          <label className="flex items-center gap-1.5 text-[11px]">
            <Switch checked={showHoles} onCheckedChange={setShowHoles} aria-label="Show holes" />
            Hole markers
          </label>
          <label className="flex items-center gap-1.5 text-[11px]">
            <Switch
              checked={showContour}
              onCheckedChange={setShowContour}
              aria-label="Show contour"
            />
            Contour
          </label>
          <div>
            <Label className="label-tech">Captured sample</Label>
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
        </div>
      }
    >
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Reference" subtitle={`${part.partNumber} · ${part.cadFile}`}>
          <ImageViewer
            src={part.referenceImage}
            alt={`Reference heat shield ${part.partNumber}`}
            className="aspect-[4/3] w-full"
            priority
          >
            {showHoles && <GeometryMarkers holes={part.config.expectedHoles} />}
          </ImageViewer>
        </Panel>
        <Panel
          title="Current image"
          subtitle={inspection.id}
          actions={<StatusBadge status={inspection.geometry.result} />}
        >
          <ImageViewer
            src={inspection.imageUrl}
            alt={`Captured heat shield for ${inspection.id}`}
            className="aspect-[4/3] w-full"
          >
            <InspectionOverlays
              inspection={inspection}
              overlays={{ geometry: showContour, yolo: false, heatmap: false, final: true }}
            />
            {showHoles && (
              <GeometryMarkers holes={part.config.expectedHoles} missing={missing} />
            )}
          </ImageViewer>
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Panel title="Deviation">
          <FieldRow
            label="Hole count"
            value={`${inspection.geometry.holeCount} / ${inspection.geometry.expectedHoleCount}`}
            mono
          />
          <FieldRow
            label="Contour IoU"
            value={inspection.geometry.contourScore.toFixed(3)}
            mono
          />
          <FieldRow
            label="Orientation deviation"
            value={`${inspection.geometry.orientationDeg.toFixed(1)}°`}
            mono
          />
          <FieldRow
            label="Position tolerance"
            value={`± ${part.config.positionToleranceMm} mm`}
            mono
          />
          <FieldRow
            label="Deviating regions"
            value={inspection.geometry.failedRegions.length}
            mono
          />
        </Panel>
        <Panel title="Geometric verdict">
          <OutcomeBanner
            outcome={inspection.geometry.result === "PASS" ? "PASS" : "FAIL"}
            headline={
              inspection.geometry.result === "PASS"
                ? "Component matches the reference within configured tolerance."
                : "Component deviates from the reference beyond configured tolerance."
            }
          />
        </Panel>
      </div>
    </AppShell>
  );
}
