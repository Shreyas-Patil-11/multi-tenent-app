import { useState } from "react";
import {
  Building2,
  ChevronDown,
  Hash,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  UserPlus,
  Plus,
  X,
} from "lucide-react";
import Logo from "../ui/Logo";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Alert from "../ui/Alert";
import { cn } from "../../utils/cn";

const SECTION_LABEL =
  "text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400";

function IconButton({ label, onClick, className, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "focus-ring inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
        className,
      )}
    >
      {children}
    </button>
  );
}

// Compact collapsible block used for "Create workspace" and "Join workspace".
function CollapsibleSection({ icon: Icon, title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="focus-ring flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <Icon className="size-4 text-slate-400" aria-hidden="true" />
        <span className="flex-1 text-left">{title}</span>
        <ChevronDown
          className={cn("size-4 text-slate-400 transition-transform duration-150", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {open && <div className="px-2 pt-2 pb-1">{children}</div>}
    </div>
  );
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  onNavigate,
  onCloseDrawer,
  orgs,
  activeOrg,
  onSelectOrg,
  projects,
  activeProject,
  onSelectProject,
  newOrgName,
  onNewOrgNameChange,
  onCreateOrg,
  inviteCode,
  onInviteCodeChange,
  onJoinOrg,
  orgError,
  user,
  onLogout,
  theme,
  onToggleTheme,
}) {
  const ThemeIcon = theme === "dark" ? Sun : Moon;
  const themeLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  const selectProject = (proj) => {
    onSelectProject(proj);
    onNavigate?.();
  };

  /* ---------- Collapsed rail (desktop only) ---------- */
  if (collapsed) {
    return (
      <div className="flex h-full flex-col items-center gap-2 py-3">
        <Logo showName={false} />
        <IconButton label="Expand sidebar" onClick={onToggleCollapse}>
          <PanelLeftOpen className="size-4.5" aria-hidden="true" />
        </IconButton>

        <div className="my-1 h-px w-8 bg-slate-200 dark:bg-slate-800" />

        <div className="flex w-full flex-1 flex-col items-center gap-1 overflow-y-auto px-2">
          {activeOrg &&
            projects.map((proj) => {
              const active = activeProject?.id === proj.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => selectProject(proj)}
                  title={`${proj.name} (${proj.key})`}
                  aria-label={`${proj.name} (${proj.key})`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "focus-ring flex size-9 shrink-0 items-center justify-center rounded-lg text-[10px] font-semibold transition-colors duration-150",
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
                      : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
                  )}
                >
                  {String(proj.key).slice(0, 3)}
                </button>
              );
            })}
        </div>

        <IconButton label={themeLabel} onClick={onToggleTheme}>
          <ThemeIcon className="size-4.5" aria-hidden="true" />
        </IconButton>
        <IconButton label="Logout" onClick={onLogout}>
          <LogOut className="size-4.5" aria-hidden="true" />
        </IconButton>
        <Avatar name={user.fullName} size="md" />
      </div>
    );
  }

  /* ---------- Full sidebar ---------- */
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <Logo />
        {onToggleCollapse && (
          <IconButton label="Collapse sidebar" onClick={onToggleCollapse}>
            <PanelLeftClose className="size-4.5" aria-hidden="true" />
          </IconButton>
        )}
        {onCloseDrawer && (
          <IconButton label="Close menu" onClick={onCloseDrawer}>
            <X className="size-4.5" aria-hidden="true" />
          </IconButton>
        )}
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-3 pt-2 pb-4">
        {/* Workspace switcher */}
        <section aria-labelledby="sidebar-workspace">
          <h2 id="sidebar-workspace" className={cn(SECTION_LABEL, "mb-2 px-1")}>
            Workspace
          </h2>
          {orgs.length > 0 ? (
            <div className="relative">
              <Building2
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-brand-600 dark:text-brand-300"
              />
              <Select
                aria-label="Workspace"
                value={activeOrg?.id || ""}
                onChange={(e) => onSelectOrg(e.target.value)}
                className="pl-9 font-medium"
              >
                {orgs.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name} ({org.role})
                  </option>
                ))}
              </Select>
            </div>
          ) : (
            <p className="px-1 text-[13px] text-slate-500 dark:text-slate-400">No workspaces yet.</p>
          )}
        </section>

        {/* Projects */}
        {activeOrg && (
          <section aria-labelledby="sidebar-projects">
            <h2 id="sidebar-projects" className={cn(SECTION_LABEL, "mb-2 px-1")}>
              Projects ({projects.length})
            </h2>
            {projects.length === 0 ? (
              <p className="px-1 text-[13px] text-slate-500 dark:text-slate-400">No projects yet.</p>
            ) : (
              <ul className="space-y-0.5">
                {projects.map((proj) => {
                  const active = activeProject?.id === proj.id;
                  return (
                    <li key={proj.id}>
                      <button
                        type="button"
                        onClick={() => selectProject(proj)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "focus-ring group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors duration-150",
                          active
                            ? "bg-brand-50 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                        )}
                      >
                        <Hash
                          className={cn(
                            "size-4 shrink-0",
                            active ? "text-brand-500" : "text-slate-400",
                          )}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 truncate">{proj.name}</span>
                        <span
                          className={cn(
                            "rounded px-1.5 py-px text-[10px] font-semibold tracking-wide",
                            active
                              ? "bg-brand-100 text-brand-700 dark:bg-brand-500/25 dark:text-brand-200"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
                          )}
                        >
                          {proj.key}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {/* Create / join workspace */}
        <section className="space-y-1 border-t border-slate-200 pt-4 dark:border-slate-800">
          <CollapsibleSection icon={Plus} title="Create Workspace">
            <form onSubmit={onCreateOrg} className="space-y-2">
              <Input
                type="text"
                placeholder="New workspace name..."
                aria-label="New workspace name"
                value={newOrgName}
                onChange={(e) => onNewOrgNameChange(e.target.value)}
              />
              <Button type="submit" size="sm" className="w-full">
                Create Workspace
              </Button>
            </form>
          </CollapsibleSection>

          <CollapsibleSection icon={UserPlus} title="Join Workspace">
            <form onSubmit={onJoinOrg} className="space-y-2">
              <Input
                type="text"
                placeholder="Enter Invite Code..."
                aria-label="Invite code"
                value={inviteCode}
                onChange={(e) => onInviteCodeChange(e.target.value)}
              />
              <Button type="submit" variant="secondary" size="sm" className="w-full">
                Join Workspace
              </Button>
            </form>
          </CollapsibleSection>

          {orgError && <Alert className="mt-2">{orgError}</Alert>}
        </section>
      </div>

      {/* User profile */}
      <div className="shrink-0 border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Avatar name={user.fullName} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {user.fullName}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
          <IconButton label={themeLabel} onClick={onToggleTheme}>
            <ThemeIcon className="size-4.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="Logout"
            onClick={onLogout}
            className="hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-300"
          >
            <LogOut className="size-4.5" aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
