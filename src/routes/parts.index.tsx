import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { DemoDataNotice, FieldRow, Panel, StatusBadge } from "@/components/industrial/primitives";
import { api } from "@/services/api";

export const Route = createFileRoute("/parts/")({
  head: () => ({
    meta: [
      { title: "Parts — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Configured heat-shield variants with material, thickness, inspection profile and active model version.",
      },
      { property: "og:title", content: "Parts — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Heat-shield part catalogue and inspection profiles.",
      },
    ],
  }),
  component: PartsPage,
});

function PartsPage() {
  const { data } = useQuery({ queryKey: ["parts"], queryFn: api.getParts });

  return (
    <AppShell
      title="Parts"
      subtitle="Heat-shield variants supported through inspection configuration"
      actions={<DemoDataNotice />}
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {(data ?? []).map((p) => (
          <Panel
            key={p.id}
            title={p.partNumber}
            subtitle={p.name}
            actions={<StatusBadge status={p.status} />}
          >
            <img
              src={p.referenceImage}
              alt={`Reference image for ${p.partNumber}`}
              width={1024}
              height={768}
              loading="lazy"
              className="mb-3 aspect-[4/3] w-full rounded-sm border border-border object-cover"
            />
            <FieldRow label="Material" value={p.material} />
            <FieldRow label="Thickness" value={p.thickness} mono />
            <FieldRow label="Profile" value={p.inspectionProfile} mono />
            <FieldRow label="Model version" value={p.modelVersion} mono />
            <FieldRow label="Last updated" value={p.lastUpdated} mono />
            <Button asChild variant="outline" className="mt-3 w-full">
              <Link to="/parts/$partId" params={{ partId: p.id }}>
                Open part configuration
              </Link>
            </Button>
          </Panel>
        ))}
      </div>
    </AppShell>
  );
}
