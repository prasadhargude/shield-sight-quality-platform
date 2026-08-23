import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { FieldRow, Panel, StatusBadge, StatusDot } from "@/components/industrial/primitives";
import { api } from "@/services/api";

export const Route = createFileRoute("/system-health")({
  head: () => ({
    meta: [
      { title: "System Health — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Inspection station health: camera, lighting, AI engine, backend, database, storage, CPU, memory and GPU utilisation.",
      },
      { property: "og:title", content: "System Health — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Live subsystem and hardware status for the vision station.",
      },
    ],
  }),
  component: SystemHealthPage,
});

function resourceTone(v: number) {
  return v >= 85 ? "fail" : v >= 70 ? "review" : "pass";
}

function SystemHealthPage() {
  const { data } = useQuery({ queryKey: ["system-health"], queryFn: api.getSystemHealth });
  if (!data) {
    return (
      <AppShell title="System Health">
        <p className="text-sm text-muted-foreground">Reading station telemetry…</p>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="System Health"
      subtitle="Inspection station subsystems and resource utilisation"
      actions={<StatusDot status="OK" label="Station operational" />}
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {data.subsystems.map((s) => (
          <Panel key={s.name} title={s.name} actions={<StatusBadge status={s.status} />}>
            <p className="mono text-sm text-muted-foreground">{s.detail}</p>
          </Panel>
        ))}
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <Panel title="Resource utilisation">
          <ul className="space-y-3">
            {data.resources.map((r) => {
              const tone = resourceTone(r.value);
              return (
                <li key={r.name}>
                  <div className="flex items-center justify-between">
                    <span className="label-tech">{r.name}</span>
                    <span className="mono text-sm">
                      {r.value}
                      {r.unit}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-sm bg-secondary">
                    <div
                      className={cn(
                        "h-full",
                        tone === "pass" && "bg-pass",
                        tone === "review" && "bg-review",
                        tone === "fail" && "bg-fail",
                      )}
                      style={{ width: `${r.value}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Storage above 75% triggers an archive-rotation notification.
          </p>
        </Panel>

        <Panel
          title={data.camera.name}
          subtitle="Camera monitoring"
          actions={<StatusBadge status={data.camera.status} />}
        >
          <FieldRow label="Resolution" value={data.camera.resolution} mono />
          <FieldRow label="FPS" value={data.camera.fps} mono />
          <FieldRow label="Last frame" value={`${data.camera.lastFrameSec} s ago`} mono />
          <FieldRow label="Exposure" value={data.camera.exposure} />
          <FieldRow label="Brightness" value={data.camera.brightness} />

          <div className="mt-4 space-y-3">
            <div>
              <Label className="label-tech">Exposure compensation</Label>
              <Slider defaultValue={[50]} max={100} step={1} className="mt-2" />
            </div>
            <div>
              <Label className="label-tech">Illumination output</Label>
              <Slider defaultValue={[78]} max={100} step={1} className="mt-2" />
            </div>
            <Button variant="outline" size="sm">
              Capture test frame
            </Button>
          </div>
        </Panel>
      </div>

      <Panel title="Operator error states" subtitle="Messages shown at the station" className="mt-3">
        <ul className="grid gap-2 md:grid-cols-2">
          {[
            ["Camera disconnected", "Camera unavailable. Check physical connection."],
            ["AI unavailable", "AI inspection engine unavailable."],
            ["No part detected", "No heat shield detected in inspection region."],
            ["Wrong part", "Unexpected component detected."],
            ["Low confidence", "Manual review required."],
            [
              "Image quality",
              "Insufficient image quality. Reposition component or check lighting.",
            ],
            ["Backend unavailable", "Unable to save inspection."],
          ].map(([title, message]) => (
            <li key={title} className="rounded-sm border border-border bg-panel p-3">
              <div className="label-tech">{title}</div>
              <p className="mt-1 text-sm">{message}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </AppShell>
  );
}
