import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { DemoDataNotice, FieldRow, KpiCard, Panel } from "@/components/industrial/primitives";
import { api } from "@/services/api";

export const Route = createFileRoute("/dataset")({
  head: () => ({
    meta: [
      { title: "Dataset — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Training dataset overview for heat-shield inspection: good and defective samples, annotation status and train/validation/test splits.",
      },
      { property: "og:title", content: "Dataset — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Sample counts, annotations and dataset splits for model training.",
      },
    ],
  }),
  component: DatasetPage,
});

function DatasetPage() {
  const { data } = useQuery({ queryKey: ["dataset"], queryFn: api.getDataset });
  if (!data) {
    return (
      <AppShell title="Dataset">
        <p className="text-sm text-muted-foreground">Loading dataset statistics…</p>
      </AppShell>
    );
  }

  const categories = [
    { label: "Good samples", value: data.good, hint: "Used to train the PatchCore model" },
    { label: "Defective samples", value: data.defective, hint: "Labelled defect images" },
    { label: "Reviewed samples", value: data.reviewed, hint: "Human-verified review cases" },
    { label: "Unknown anomalies", value: 61, hint: "Flagged, awaiting classification" },
  ];

  return (
    <AppShell
      title="Dataset / Training"
      subtitle="Image corpus backing the anomaly and defect models"
      actions={<DemoDataNotice />}
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {categories.map((c) => (
          <KpiCard key={c.label} label={c.label} value={c.value.toLocaleString()} hint={c.hint} tone="info" />
        ))}
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <Panel title="Dataset statistics">
          <FieldRow label="Total images" value={data.totalImages.toLocaleString()} mono />
          <FieldRow label="Good" value={data.good.toLocaleString()} mono />
          <FieldRow label="Defective" value={data.defective.toLocaleString()} mono />
          <FieldRow label="Annotated" value={data.annotated.toLocaleString()} mono />
          <FieldRow label="Unannotated" value={data.unannotated.toLocaleString()} mono />
          <FieldRow label="Reviewed" value={data.reviewed.toLocaleString()} mono />
          <FieldRow label="Training split" value={data.train.toLocaleString()} mono />
          <FieldRow label="Validation split" value={data.validation.toLocaleString()} mono />
          <FieldRow label="Test split" value={data.test.toLocaleString()} mono />
        </Panel>

        <Panel title="Dataset classes" subtitle="Annotated instances per class">
          <ul className="space-y-2">
            {data.classes.map((c) => (
              <li key={c.name} className="flex items-center gap-3">
                <span className="w-36 text-sm">{c.name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-sm bg-secondary">
                  <div
                    className="h-full bg-info"
                    style={{ width: `${(c.count / 140) * 100}%` }}
                  />
                </div>
                <span className="mono w-12 text-right text-sm">{c.count}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Class balance is indicative only. Retraining is performed offline; this console
            records samples for the next scheduled training job.
          </p>
        </Panel>
      </div>
    </AppShell>
  );
}
