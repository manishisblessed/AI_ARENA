"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  History,
  Users,
  BarChart3,
  CreditCard,
  Settings,
  Zap,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { AdminNavLink } from "@/components/layout/admin-nav-link";
import { PlanBadge } from "@/components/billing/plan-badge";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/compare/new", label: "New Comparison", icon: Sparkles },
  { href: "/history", label: "History", icon: History },
  { href: "/workspaces", label: "Workspaces", icon: Users },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface AppSidebarProps {
  className?: string;
  collapsed?: boolean;
  onToggle?: () => void;
}

export function AppSidebar({ className, collapsed = false, onToggle }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-zinc-800/80 bg-zinc-950/90 transition-all duration-200",
        collapsed ? "w-16" : "w-60",
        className
      )}
    >
      <div className={cn("flex items-center gap-2 py-5", collapsed ? "justify-center px-2" : "px-5")}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600">
          <Zap className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-bold text-zinc-100">AI Arena</p>
            <p className="text-xs text-zinc-500">Model Comparison</p>
          </div>
        )}
      </div>

      <nav className={cn("flex-1 space-y-1", collapsed ? "px-2" : "px-3")} aria-label="Main navigation">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center rounded-xl text-sm font-medium transition-colors",
                collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5",
                active
                  ? "bg-violet-500/15 text-violet-200"
                  : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && item.label}
            </Link>
          );
        })}
        {!collapsed && <AdminNavLink />}
      </nav>

      <div className={cn("border-t border-zinc-800/80", collapsed ? "p-2" : "p-4")}>
        {!collapsed && (
          <>
            <PlanBadge />
            <p className="mt-2 text-xs text-zinc-600">4 providers active</p>
          </>
        )}
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className={cn(
              "flex items-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800/60 hover:text-zinc-200",
              collapsed ? "mx-auto mt-0 p-2" : "mt-3 gap-2 px-2 py-1.5 text-xs"
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                Collapse
              </>
            )}
          </button>
        )}
      </div>
    </aside>
  );
}
