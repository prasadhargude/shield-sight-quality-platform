import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DemoDataNotice, Panel, StatusBadge } from "@/components/industrial/primitives";
import { api, type InspectionQuery } from "@/services/api";
import { MODEL_VERSIONS, OPERATORS, batches, defectClasses, parts } from "@/mocks/data";

export const Route = createFileRoute("/history/")({
  head: () => ({
    meta: [
      { title: "Inspection History — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Search and filter traceable heat-shield inspection records by part, batch, result, defect type, operator and model version.",
      },
      { property: "og:title", content: "Inspection History — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Traceable inspection records for every inspected heat shield.",
      },
    ],
  }),
  component: HistoryPage,
});

const ALL = "ALL";

function HistoryPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<InspectionQuery>({});
  const { data } = useQuery({
    queryKey: ["inspections", filters],
    queryFn: () => api.getInspections(filters),
  });

  const set = (key: keyof InspectionQuery, value: string) =>
    setFilters((f) => ({ ...f, [key]: value }));

  return (
    <AppShell
      title="Inspection History"
      subtitle="Complete traceability of every inspection cycle"
      actions={<DemoDataNotice />}
    >
      <Panel title="Filters" bodyClassName="p-3">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-7">
          <div className="xl:col-span-2">
            <Label className="label-tech">Search</Label>
            <div className="relative mt-1">
              <Search className="absolute top-2.5 left-2 size-3.5 text-muted-foreground" />
              <Input
                className="h-8 pl-7"
                placeholder="Search inspection ID / part number"
                value={filters.search ?? ""}
                onChange={(e) => set("search", e.target.value)}
              />
            </div>
          </div>
          {(
            [
              ["partNumber", "Part", [ALL, ...parts.map((p) => p.partNumber)]],
              ["result", "Result", [ALL, "PASS", "FAIL", "REVIEW"]],
              ["defect", "Defect", [ALL, "NONE", ...defectClasses.map((d) => d.name)]],
              ["operator", "Operator", [ALL, ...OPERATORS]],
              ["batchId", "Batch", [ALL, ...batches.map((b) => b.id)]],
              ["modelVersion", "Model", [ALL, ...MODEL_VERSIONS]],
            ] as const
          ).map(([key, label, options]) => (
            <div key={key}>
              <Label className="label-tech">{label}</Label>
              <Select
                value={(filters[key] as string) ?? ALL}
                onValueChange={(v) => set(key, v)}
              >
                <SelectTrigger className="mt-1 h-8 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o === ALL ? "All" : o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Label className="label-tech">Date from</Label>
          <Input
            type="date"
            className="h-8 w-40"
            onChange={(e) => set("from", e.target.value ? `${e.target.value}T00:00:00Z` : "")}
          />
          <Label className="label-tech">to</Label>
          <Input
            type="date"
            className="h-8 w-40"
            onChange={(e) => set("to", e.target.value ? `${e.target.value}T23:59:59Z` : "")}
          />
          <Button variant="ghost" size="sm" onClick={() => setFilters({})}>
            Clear
          </Button>
          <span className="mono ml-auto text-xs text-muted-foreground">
            {data?.length ?? 0} records
          </span>
        </div>
      </Panel>

      <Panel title="Inspection records" className="mt-3" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Inspection ID</TableHead>
                <TableHead>Part</TableHead>
                <TableHead>Date / time</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Defect</TableHead>
                <TableHead className="text-right">Confidence</TableHead>
                <TableHead className="text-right">Anomaly</TableHead>
                <TableHead>Operator</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((i) => (
                <TableRow
                  key={i.id}
                  className="cursor-pointer"
                  onClick={() => void navigate({ to: "/history/$id", params: { id: i.id } })}
                >
                  <TableCell className="mono text-xs">{i.id}</TableCell>
                  <TableCell className="mono text-xs">{i.partNumber}</TableCell>
                  <TableCell className="mono text-xs text-muted-foreground">
                    {i.timestamp.slice(0, 16).replace("T", " ")}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={i.result} />
                  </TableCell>
                  <TableCell className="text-xs">{i.defects[0]?.defectClass ?? "—"}</TableCell>
                  <TableCell className="mono text-right text-xs">
                    {(i.confidence * 100).toFixed(1)}%
                  </TableCell>
                  <TableCell className="mono text-right text-xs">
                    {i.anomaly.score.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-xs">{i.operator}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      Open
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {data?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                    No inspections match the selected filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Panel>
    </AppShell>
  );
}
