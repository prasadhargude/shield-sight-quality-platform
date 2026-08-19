import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  Bell,
  BrainCircuit,
  Boxes,
  Database,
  FileText,
  GitCompare,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MonitorPlay,
  ScanLine,
  Settings,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { StatusDot } from "@/components/industrial/primitives";
import { ROLE_LABEL, canAccess, useSession } from "@/lib/session";
import { notifications } from "@/mocks/data";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/live", label: "Live Inspection", icon: ScanLine },
  { to: "/history", label: "Inspection History", icon: History },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/parts", label: "Parts", icon: Boxes },
  { to: "/defects", label: "Defect Library", icon: TriangleAlert },
  { to: "/reference", label: "Reference Inspection", icon: GitCompare },
  { to: "/models", label: "AI Models", icon: BrainCircuit },
  { to: "/dataset", label: "Dataset", icon: Database },
  { to: "/review", label: "Review Queue", icon: ListChecks },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/system-health", label: "System Health", icon: Activity },
  { to: "/demo", label: "Demo Mode", icon: MonitorPlay },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function Clock() {
  const [now, setNow] = useState<string>("--:--:--");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString([], { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="mono text-xs text-muted-foreground">{now}</span>;
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useSession();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="flex flex-col gap-0.5 p-2">
      {NAV.map(({ to, label, icon: Icon }) => {
        const allowed = canAccess(user?.role, to);
        const active = pathname === to || pathname.startsWith(`${to}/`);
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            aria-disabled={!allowed}
            title={allowed ? label : `${label} — restricted for your role`}
            className={cn(
              "flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-[13px] font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_2px_0_0_0_var(--color-info)]"
                : "text-sidebar-foreground hover:bg-sidebar-accent/60",
              !allowed && "pointer-events-none opacity-35",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function NotificationDrawer() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative size-8" aria-label="Notifications">
          <Bell className="size-4" />
          <span className="absolute top-1 right-1 size-1.5 rounded-full bg-fail" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full bg-card sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-sm tracking-wide uppercase">Notifications</SheetTitle>
        </SheetHeader>
        <ul className="space-y-2 overflow-y-auto px-4 pb-4">
          {notifications.map((n) => (
            <li key={n.id} className="rounded-sm border border-border bg-panel p-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-[11px] font-bold tracking-wide uppercase",
                    n.type === "FAIL" && "text-fail",
                    n.type === "REVIEW" && "text-review",
                    n.type === "SYSTEM" && "text-review",
                    n.type === "INFO" && "text-info",
                  )}
                >
                  {n.title}
                </span>
                <span className="mono text-[10px] text-muted-foreground">{n.time}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{n.detail}</p>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { user, ready, logout } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && !user) void navigate({ to: "/" });
  }, [ready, user, navigate]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading inspection console…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed inset-x-0 top-0 z-30 flex h-12 items-center gap-3 border-b border-border bg-sidebar px-3">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8 lg:hidden" aria-label="Open navigation">
              <Menu className="size-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 bg-sidebar p-0">
            <SheetHeader className="border-b border-sidebar-border">
              <SheetTitle className="text-sm tracking-wide uppercase">Navigation</SheetTitle>
            </SheetHeader>
            <NavList />
          </SheetContent>
        </Sheet>

        <Link to="/dashboard" className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-sm border border-info/50 bg-info-muted text-[11px] font-bold text-info">
            FG
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              Fitwel Gasket
            </span>
            <span className="block text-[12px] font-bold tracking-wide">
              AI HEAT SHIELD INSPECTION
            </span>
          </span>
        </Link>

        <div className="ml-auto hidden items-center gap-4 xl:flex">
          <StatusDot status="OK" label="System online" />
          <StatusDot status="CONNECTED" label="Camera connected" />
          <StatusDot status="OK" label="AI engine ready" />
          <span className="mono text-xs text-muted-foreground">
            PART <span className="text-foreground">HS-001</span>
          </span>
          <span className="mono text-xs text-muted-foreground">
            MODEL <span className="text-foreground">v1.4.2</span>
          </span>
          <Clock />
        </div>
        <div className="ml-auto xl:ml-0">
          <NotificationDrawer />
        </div>
      </header>

      <aside className="fixed top-12 bottom-0 left-0 z-20 hidden w-56 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex-1 overflow-y-auto">
          <NavList />
        </div>
        <div className="border-t border-sidebar-border p-3">
          <div className="text-[13px] font-semibold">{user.name}</div>
          <div className="label-tech">{ROLE_LABEL[user.role]}</div>
          <Button
            variant="outline"
            size="sm"
            className="mt-2 w-full justify-start gap-2"
            onClick={() => {
              logout();
              void navigate({ to: "/" });
            }}
          >
            <LogOut className="size-3.5" /> Logout
          </Button>
        </div>
      </aside>

      <main className="pt-12 lg:pl-56">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border bg-panel px-4 py-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight uppercase">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        <div className="p-4">{children}</div>
        <footer className="border-t border-border px-4 py-3 text-[11px] text-muted-foreground">
          Inspection results are based on configured inspection criteria and Fitwel's validated
          quality specifications. This system is an inspection aid.
        </footer>
      </main>
    </div>
  );
}
