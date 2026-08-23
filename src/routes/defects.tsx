import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldRow, Panel, StatusBadge } from "@/components/industrial/primitives";
import { api } from "@/services/api";
import type { DefectClass } from "@/types/inspection";

export const Route = createFileRoute("/defects")({
  head: () => ({
    meta: [
      { title: "Defect Library — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Configurable defect classes for heat-shield inspection with severity and detection method (YOLO, PatchCore, geometry).",
      },
      { property: "og:title", content: "Defect Library — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Configurable defect taxonomy for the inspection station.",
      },
    ],
  }),
  component: DefectsPage,
});

function DefectsPage() {
  const { data } = useQuery({ queryKey: ["defects"], queryFn: api.getDefects });
  const [local, setLocal] = useState<Record<string, boolean>>({});
  const enabled = (d: DefectClass) => local[d.id] ?? d.enabled;

  return (
    <AppShell
      title="Defect Library"
      subtitle="Detection classes are configurable per part profile"
      actions={
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" /> Add defect class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add defect class</DialogTitle>
              <DialogDescription>
                New classes require annotated samples before the detector can recognise them.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="dname">Name</Label>
                <Input id="dname" placeholder="e.g. Weld spatter" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ddesc">Description</Label>
                <Textarea id="ddesc" rows={3} placeholder="How the defect appears on the part…" />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={() =>
                  toast.success("Defect class staged", {
                    description: "Pending confirmation of Fitwel's defect specification.",
                  })
                }
              >
                Save class
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      }
    >
      <p className="mb-3 rounded-sm border border-review/30 bg-review-muted px-3 py-2 text-xs text-review">
        Provisional taxonomy. These classes are placeholders for prototyping and are not yet
        confirmed as Fitwel Gasket's official defect categories.
      </p>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {(data ?? []).map((d) => (
          <Panel
            key={d.id}
            title={d.name}
            subtitle={d.category}
            actions={<StatusBadge status={d.severity} label={d.severity} />}
          >
            <p className="text-sm text-muted-foreground">{d.description}</p>
            <div className="mt-3">
              <div className="label-tech">Detection method</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {d.methods.map((m) => (
                  <span
                    key={m}
                    className="rounded-sm border border-info/40 bg-info-muted px-2 py-0.5 text-[11px] font-semibold text-info"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-3">
              <FieldRow label="Annotated samples" value={d.sampleCount} mono />
              <div className="flex items-center justify-between py-1.5">
                <span className="label-tech">Enabled in profile</span>
                <Switch
                  checked={enabled(d)}
                  onCheckedChange={(v) => setLocal((l) => ({ ...l, [d.id]: v }))}
                  aria-label={`Enable ${d.name}`}
                />
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </AppShell>
  );
}
