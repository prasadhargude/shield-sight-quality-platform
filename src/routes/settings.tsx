import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Panel, StatusBadge } from "@/components/industrial/primitives";
import { OPERATORS, parts } from "@/mocks/data";
import { ROLE_LABEL, useSession } from "@/lib/session";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Fitwel AI Inspection" },
      {
        name: "description",
        content:
          "Configure inspection defaults, camera parameters, AI thresholds, notification alerts and user roles for the inspection station.",
      },
      { property: "og:title", content: "Settings — Fitwel AI Inspection" },
      {
        property: "og:description",
        content: "Station, model-threshold and user-role configuration.",
      },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useSession();
  const isAdmin = user?.role === "ADMIN";

  return (
    <AppShell
      title="Settings"
      subtitle="Station configuration — changes apply to the local inspection profile"
      actions={
        <Button size="sm" onClick={() => toast.success("Settings saved locally")}>
          Save changes
        </Button>
      }
    >
      <Tabs defaultValue="inspection">
        <TabsList>
          <TabsTrigger value="inspection">Inspection</TabsTrigger>
          <TabsTrigger value="camera">Camera</TabsTrigger>
          <TabsTrigger value="ai">AI</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="inspection">
          <Panel title="Inspection defaults">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="label-tech">Default part</Label>
                <Select defaultValue={parts[0]!.id}>
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {parts.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.partNumber} — {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="label-tech">Inspection mode</Label>
                <Select defaultValue="AUTOMATIC">
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AUTOMATIC">Automatic</SelectItem>
                    <SelectItem value="MANUAL">Manual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between rounded-sm border border-border p-3">
                <Label className="label-tech">Auto inspection on part detect</Label>
                <Switch defaultChecked />
              </div>
              <div />
              <div>
                <Label className="label-tech">Review threshold — 0.65</Label>
                <Slider defaultValue={[65]} max={100} step={1} className="mt-3" />
              </div>
              <div>
                <Label className="label-tech">Fail threshold — 0.85</Label>
                <Slider defaultValue={[85]} max={100} step={1} className="mt-3" />
              </div>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="camera">
          <Panel title="Camera">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="label-tech">Camera selection</Label>
                <Select defaultValue="cam1">
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cam1">Camera 01</SelectItem>
                    <SelectItem value="cam2">Camera 02</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="label-tech">Resolution</Label>
                <Select defaultValue="1080">
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1080">1920 × 1080</SelectItem>
                    <SelectItem value="1440">2560 × 1440</SelectItem>
                    <SelectItem value="2160">3840 × 2160</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="label-tech">Exposure (ms)</Label>
                <Input className="mt-1" defaultValue="12" />
              </div>
              <div>
                <Label className="label-tech">FPS</Label>
                <Input className="mt-1" defaultValue="30" />
              </div>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="ai">
          <Panel title="AI thresholds">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="label-tech">YOLO confidence threshold — 0.70</Label>
                <Slider defaultValue={[70]} max={100} step={1} className="mt-3" />
              </div>
              <div>
                <Label className="label-tech">PatchCore threshold — 0.75</Label>
                <Slider defaultValue={[75]} max={100} step={1} className="mt-3" />
              </div>
              <div>
                <Label className="label-tech">Active model version</Label>
                <Select defaultValue="v1.4.2">
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="v1.4.2">v1.4.2 (current)</SelectItem>
                    <SelectItem value="v1.4.0">v1.4.0</SelectItem>
                    <SelectItem value="v1.3.7">v1.3.7</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="notifications">
          <Panel title="Alerts">
            <ul className="space-y-2">
              {[
                ["Failure alerts", "Notify on every FAIL disposition"],
                ["Review alerts", "Notify when a part needs human verification"],
                ["System alerts", "Camera, storage and AI engine warnings"],
              ].map(([title, detail]) => (
                <li
                  key={title}
                  className="flex items-center justify-between rounded-sm border border-border p-3"
                >
                  <div>
                    <div className="text-sm font-medium">{title}</div>
                    <div className="text-xs text-muted-foreground">{detail}</div>
                  </div>
                  <Switch defaultChecked />
                </li>
              ))}
            </ul>
          </Panel>
        </TabsContent>

        <TabsContent value="users">
          <Panel
            title="Users, roles and permissions"
            subtitle={isAdmin ? undefined : "Read-only — administrator role required to edit"}
            bodyClassName="p-0"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  ["OPERATOR", "Run inspections, review uncertain cases, view history"],
                  [
                    "QUALITY_ENGINEER",
                    "Configure inspections, analytics, defects, model review, reports",
                  ],
                  ["ADMIN", "Users, models, system, hardware, all settings"],
                ].map(([role, perms], i) => (
                  <TableRow key={role}>
                    <TableCell className="text-xs">{OPERATORS[i]}</TableCell>
                    <TableCell className="text-xs font-medium">
                      {ROLE_LABEL[role as keyof typeof ROLE_LABEL]}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{perms}</TableCell>
                    <TableCell>
                      <StatusBadge status="ACTIVE" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="p-4">
              <Button size="sm" variant="outline" disabled={!isAdmin}>
                Add user
              </Button>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
