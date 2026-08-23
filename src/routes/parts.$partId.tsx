import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { FieldRow, Panel, StatusBadge } from "@/components/industrial/primitives";
import { GeometryMarkers, ImageViewer } from "@/components/industrial/ImageViewer";
import { api } from "@/services/api";

export const Route = createFileRoute("/parts/$partId")({
  head: () => ({
    meta: [
      { title: "Part Configuration — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Heat-shield part detail: reference image, dimensions, tolerances, geometry rules, defect classes and decision thresholds.",
      },
      { property: "og:title", content: "Part Configuration — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Per-variant inspection configuration for a heat-shield part.",
      },
    ],
  }),
  component: PartDetailPage,
});

function PartDetailPage() {
  const { partId } = Route.useParams();
  const { data: part, isPending } = useQuery({
    queryKey: ["part", partId],
    queryFn: () => api.getPart(partId),
  });

  if (isPending) {
    return (
      <AppShell title="Part Configuration">
        <p className="text-sm text-muted-foreground">Loading part…</p>
      </AppShell>
    );
  }

  if (!part) {
    return (
      <AppShell title="Part Configuration">
        <Panel title="Part not found">
          <p className="text-sm text-muted-foreground">
            No part is configured with id <span className="mono">{partId}</span>.
          </p>
          <Button asChild variant="outline" className="mt-3">
            <Link to="/parts">Back to parts</Link>
          </Button>
        </Panel>
      </AppShell>
    );
  }

  const c = part.config;

  return (
    <AppShell
      title={part.partNumber}
      subtitle={part.name}
      actions={
        <>
          <StatusBadge status={part.status} />
          <Button asChild variant="outline" size="sm">
            <Link to="/parts">Back to parts</Link>
          </Button>
        </>
      }
    >
      <div className="grid gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(320px,2fr)]">
        <Panel title="Reference image" subtitle="Expected mounting-hole layout overlaid">
          <ImageViewer
            src={part.referenceImage}
            alt={`Reference heat shield ${part.partNumber}`}
            className="aspect-[4/3] w-full"
            priority
          >
            <GeometryMarkers holes={c.expectedHoles} />
          </ImageViewer>
        </Panel>

        <div className="space-y-3">
          <Panel title="Part specification">
            <FieldRow label="Part number" value={part.partNumber} mono />
            <FieldRow label="Material" value={part.material} />
            <FieldRow label="Thickness" value={part.thickness} mono />
            <FieldRow label="Dimensions" value={part.dimensions} mono />
            <FieldRow label="Tolerance" value={part.tolerance} mono />
            <FieldRow label="CAD / reference file" value={part.cadFile} mono />
            <FieldRow label="Model version" value={part.modelVersion} mono />
            <FieldRow label="Last updated" value={part.lastUpdated} mono />
          </Panel>

          <Panel title="Inspection configuration">
            <FieldRow label="Required holes" value={c.requiredHoles} mono />
            <FieldRow label="Position tolerance" value={`${c.positionToleranceMm} mm`} mono />
            <FieldRow label="Required clips" value={c.requiredClips} mono />
            <FieldRow
              label="Mounting features"
              value={c.requiredMountingFeatures.join(", ")}
            />
            <FieldRow
              label="Surface inspection"
              value={<StatusBadge status={c.surfaceInspectionEnabled ? "ACTIVE" : "DISABLED"} />}
            />
            <FieldRow label="PatchCore threshold" value={c.patchcoreThreshold.toFixed(2)} mono />
            <FieldRow label="Decision threshold" value={c.decisionThreshold.toFixed(2)} mono />
            <FieldRow label="Review threshold" value={c.reviewThreshold.toFixed(2)} mono />

            <div className="mt-3">
              <div className="label-tech">Expected hole coordinates (normalized)</div>
              <ul className="mono mt-1 grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                {c.expectedHoles.map((h) => (
                  <li key={h.id}>
                    {h.id}: x {h.x.toFixed(2)} · y {h.y.toFixed(2)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3">
              <div className="label-tech">Geometry rules</div>
              <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
                {c.geometryRules.map((r) => (
                  <li key={r}>• {r}</li>
                ))}
              </ul>
            </div>

            <div className="mt-3">
              <div className="label-tech">YOLO defect classes</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {c.yoloClasses.map((y) => (
                  <span
                    key={y}
                    className="rounded-sm border border-border bg-secondary px-2 py-0.5 text-[11px]"
                  >
                    {y}
                  </span>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}
