import { X } from "lucide-react";
import Avatar from "../ui/Avatar";
import { PriorityBadge, TypeIcon } from "../ui/Badge";
import { cn } from "../../utils/cn";

export default function IssueCard({ issue, dimmed, onDragStart, onDragEnd, onOpen, onDelete }) {
  return (
    <div
      role="button"
      tabIndex={0}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpen();
        }
      }}
      className={cn(
        "focus-ring group cursor-grab rounded-xl border border-slate-200 bg-white p-3 shadow-xs transition-[transform,box-shadow,border-color,opacity] duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700",
        dimmed && "opacity-50",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <TypeIcon type={issue.type} className="size-3.5" />
          {issue.issueKey}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          onKeyDown={(e) => e.stopPropagation()}
          title="Delete issue"
          aria-label={`Delete issue ${issue.issueKey}`}
          className="focus-ring -m-1 rounded-md p-1 text-slate-400 opacity-0 transition-[opacity,color,background-color] duration-150 group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 pointer-coarse:opacity-100 dark:hover:bg-red-500/10 dark:hover:text-red-300"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2 text-sm leading-snug font-medium text-slate-900 dark:text-slate-100">
        {issue.title}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {issue.type}
          </span>
          <PriorityBadge priority={issue.priority} />
        </div>
        <Avatar
          name={issue.assigneeName}
          size="sm"
          title={issue.assigneeName ? `Assigned to ${issue.assigneeName}` : "Unassigned"}
        />
      </div>
    </div>
  );
}
