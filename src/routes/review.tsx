import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Panel, StatusBadge } from "@/components/industrial/primitives";
import { api } from "@/services/api";

export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Review Queue — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Human verification queue for uncertain AI predictions; confirmed samples are collected for the next scheduled retraining job.",
      },
      { property: "og:title", content: "Review Queue — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Active-learning review of low-confidence inspection results.",
      },
    ],
  }),
  component: ReviewQueuePage,
});

function ReviewQueuePage() {
  const { data } = useQuery({ queryKey: ["review-queue"], queryFn: api.getReviewQueue });
  const [resolved, setResolved] = useState<Record<string, string>>({});
  const [reason, setReason] = useState("");

  const decide = (id: string, decision: "PASS" | "DEFECT") => {
    void api.submitReview(id, decision, reason);
    setResolved((r) => ({ ...r, [id]: decision }));
    toast.success(
      decision === "DEFECT" ? "Added to reviewed dataset" : "Accepted as pass",
      {
        description:
          "The sample is queued for the next scheduled retraining job. No model is retrained instantly.",
      },
    );
  };

  return (
    <AppShell
      title="Review Queue"
      subtitle="Uncertain predictions awaiting human verification"
      actions={
        <span className="mono text-xs text-muted-foreground">
          {(data ?? []).filter((r) => !resolved[r.id]).length} open
        </span>
      }
    >
      <p className="mb-3 rounded-sm border border-review/30 bg-review-muted px-3 py-2 text-xs text-review">
        AI confidence is below the automatic decision threshold for these inspections. Human
        verification is required before the part is dispositioned.
      </p>

      <Panel title="Pending review" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Case</TableHead>
                <TableHead>Part</TableHead>
                <TableHead>Prediction</TableHead>
                <TableHead className="text-right">Confidence</TableHead>
                <TableHead className="text-right">Anomaly</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <img
                      src={r.imageUrl}
                      alt={`Heat shield ${r.partNumber} flagged for review`}
                      width={1024}
                      height={768}
                      loading="lazy"
                      className="h-12 w-16 rounded-sm border border-border object-cover"
                    />
                  </TableCell>
                  <TableCell className="mono text-xs">{r.id}</TableCell>
                  <TableCell className="mono text-xs">{r.partNumber}</TableCell>
                  <TableCell className="text-xs">{r.prediction}</TableCell>
                  <TableCell className="mono text-right text-xs text-review">
                    {(r.confidence * 100).toFixed(0)}%
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {r.anomalyScore.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={resolved[r.id] ? "PASS" : "REVIEW_REQUIRED"}
                      label={resolved[r.id] ? `Resolved · ${resolved[r.id]}` : "Review required"}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!!resolved[r.id]}
                        onClick={() => decide(r.id, "PASS")}
                      >
                        Pass
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!!resolved[r.id]}
                        onClick={() => decide(r.id, "DEFECT")}
                      >
                        Defect
                      </Button>
                      <Button asChild size="sm" variant="ghost">
                        <Link to="/history/$id" params={{ id: r.inspectionId }}>
                          View
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Panel>

      <Panel title="Review reason" className="mt-3">
        <Label htmlFor="review-reason" className="label-tech">
          Applied to the next decision you submit
        </Label>
        <Textarea
          id="review-reason"
          className="mt-1"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Faint tool mark, within cosmetic acceptance limit."
        />
        <p className="mt-2 text-[11px] text-muted-foreground">
          Review decisions and reasons are stored with the inspection record and added to the
          retraining dataset. Model retraining runs as a separate scheduled job.
        </p>
      </Panel>
    </AppShell>
  );
}
