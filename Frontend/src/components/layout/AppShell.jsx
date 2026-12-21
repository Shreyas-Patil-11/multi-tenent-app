import { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import Logo from "../ui/Logo";
import { cn } from "../../utils/cn";

/**
 * Page frame: collapsible sidebar on desktop, off-canvas drawer on mobile.
 * `sidebar` is a render function so the shell owns the layout state while the
 * Dashboard keeps owning all data.
 */
export default function AppShell({ sidebar, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Esc closes the drawer, and the page behind it doesn't scroll while it's open.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 z-20 hidden h-screen shrink-0 border-r border-slate-200 bg-white transition-[width] duration-200 lg:block dark:border-slate-800 dark:bg-slate-900",
          collapsed ? "w-[68px]" : "w-72",
        )}
      >
        {sidebar({
          collapsed,
          onToggleCollapse: () => setCollapsed((c) => !c),
          onNavigate: undefined,
        })}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            onClick={closeDrawer}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px] animate-fade-in"
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-2xl animate-drawer-in dark:border-slate-800 dark:bg-slate-900"
          >
            {sidebar({
              collapsed: false,
              onToggleCollapse: undefined,
              onNavigate: closeDrawer,
              onCloseDrawer: closeDrawer,
            })}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/90">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            title="Open menu"
            className="focus-ring -ml-1.5 rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <Logo />
        </div>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
