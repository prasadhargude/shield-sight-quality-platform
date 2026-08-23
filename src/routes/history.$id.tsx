import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  FieldRow,
  OutcomeBanner,
  Panel,
  StatusBadge,
} from "@/components/industrial/primitives";
import {
  GeometryMarkers,
  ImageViewer,
  InspectionOverlays,
} from "@/components/industrial/ImageViewer";
import {
  AnomalyPanel,
  DecisionFusionPanel,
  GeometryResultPanel,
  YoloPanel,
} from "@/components/industrial/ResultPanels";
import { api } from "@/services/api";
import { parts } from "@/mocks/data";

export const Route = createFileRoute("/history/$id")({
  head: () => ({
    meta: [
      { title: "Inspection Detail — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Full inspection record: captured image layers, geometry checks, anomaly score, detected defects and decision fusion reasoning.",
      },
      { property: "og:title", content: "Inspection Detail — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Per-stage breakdown of a single heat-shield inspection.",
      },
    ],
  }),
  component: InspectionDetailPage,
});

const OFF = { geometry: false, yolo: false, heatmap: false, final: false };

function InspectionDetailPage() {
  const { id } = Route.useParams();
  const { data: inspection, isPending } = useQuery({
    queryKey: ["inspection", id],
    queryFn: () => api.getInspection(id),
  });
  const part = parts.find((p) => p.id === inspection?.partId);

  if (isPending) {
    return (
      <AppShell title="Inspection Detail">
        <p className="text-sm text-muted-foreground">Loading inspection record…</p>
      </AppShell>
    );
  }

  if (!inspection) {
    return (
      <AppShell title="Inspection Detail">
        <Panel title="Record not found">
          <p className="text-sm text-muted-foreground">
            No inspection record exists for <span className="mono">{id}</span>.
          </p>
          <Button asChild variant="outline" className="mt-3">
            <Link to="/history">Back to history</Link>
          </Button>
        </Panel>
      </AppShell>
    );
  }

  const missingHoles =
    inspection.geometry.holeCount < inspection.geometry.expectedHoleCount ? ["H4"] : [];

  return (
    <AppShell
      title={inspection.id}
      subtitle={`${inspection.partNumber} · batch ${inspection.batchId}`}
      actions={
        <>
          <StatusBadge status={inspection.result} />
          <Button asChild variant="outline" size="sm">
            <Link to="/history">Back to history</Link>
          </Button>
        </>
      }
    >
      <div className="grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(340px,1fr)]">
        <div className="space-y-3">
          <Panel title="Captured image" bodyClassName="p-3">
            <Tabs defaultValue="final">
              <TabsList>
                <TabsTrigger value="original">Original</TabsTrigger>
                <TabsTrigger value="geometry">Geometry</TabsTrigger>
                <TabsTrigger value="yolo">YOLO</TabsTrigger>
                <TabsTrigger value="patchcore">PatchCore</TabsTrigger>
                <TabsTrigger value="final">Final result</TabsTrigger>
              </TabsList>
              {(
                [
                  ["original", OFF],
                  ["geometry", { ...OFF, geometry: true }],
                  ["yolo", { ...OFF, yolo: true }],
                  ["patchcore", { ...OFF, heatmap: true }],
                  ["final", { geometry: true, yolo: true, heatmap: true, final: true }],
                ] as const
              ).map(([value, overlays]) => (
                <TabsContent key={value} value={value}>
                  <ImageViewer
                    src={inspection.imageUrl}
                    alt={`Heat shield ${inspection.partNumber} — ${value} view`}
                    className="aspect-[4/3] w-full"
                    priority
                  >
                    <InspectionOverlays inspection={inspection} overlays={overlays} />
                    {value === "geometry" && part && (
                      <GeometryMarkers holes={part.config.expectedHoles} missing={missingHoles} />
                    )}
                  </ImageViewer>
                </TabsContent>
              ))}
            </Tabs>
          </Panel>

          <DecisionFusionPanel inspection={inspection} />
        </div>

        <div className="space-y-3">
          <Panel title="Final result">
            <OutcomeBanner
              outcome={inspection.result}
              headline={
                inspection.result === "PASS"
                  ? "All configured inspection criteria satisfied."
                  : inspection.fusion.reason
              }
            />
            <div className="mt-3">
              <FieldRow label="Inspection ID" value={inspection.id} mono />
              <FieldRow label="Part number" value={inspection.partNumber} mono />
              <FieldRow label="Batch" value={inspection.batchId} mono />
              <FieldRow
                label="Timestamp"
                value={inspection.timestamp.replace("T", " ").replace("Z", " UTC")}
                mono
              />
              <FieldRow label="Operator" value={inspection.operator} />
              <FieldRow label="Model version" value={inspection.modelVersion} mono />
              <FieldRow label="Camera" value={inspection.camera} />
              <FieldRow label="Duration" value={`${inspection.inspectionTime} s`} mono />
            </div>
          </Panel>
          <GeometryResultPanel inspection={inspection} />
          <AnomalyPanel inspection={inspection} />
          <YoloPanel inspection={inspection} />
        </div>
      </div>
    </AppShell>
  );
}
