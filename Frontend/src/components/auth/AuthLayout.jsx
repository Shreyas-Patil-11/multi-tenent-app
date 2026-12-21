import { Columns3, Users, Zap } from "lucide-react";
import Logo from "../ui/Logo";

const FEATURES = [
  {
    icon: Columns3,
    title: "Boards that keep up",
    text: "Drag issues across To Do, In Progress, In Review and Done.",
  },
  {
    icon: Zap,
    title: "Live for everyone",
    text: "Changes, comments and activity show up for the whole team instantly.",
  },
  {
    icon: Users,
    title: "Workspaces for every team",
    text: "Invite teammates with a code and manage roles in one place.",
  },
];

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] dark:bg-slate-950">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-brand-700 via-brand-600 to-violet-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-20 size-[28rem] rounded-full bg-violet-300/20 blur-3xl"
        />

        <Logo nameClassName="text-white" className="relative" />

        <div className="relative max-w-md">
          <h2 className="text-4xl leading-tight font-semibold tracking-tight">
            Ship work, not status updates.
          </h2>
          <p className="mt-4 text-base text-brand-100">
            Plan projects, track issues and keep your team in sync on one calm board.
          </p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-0.5 text-sm text-brand-100">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-brand-200">Built for teams that move fast.</p>
      </aside>

      {/* Form side */}
      <main className="flex flex-col items-center justify-center px-5 py-10 sm:px-8">
        <Logo className="mb-8 lg:hidden" />
        {children}
      </main>
    </div>
  );
}
