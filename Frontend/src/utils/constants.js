import { Bug, Sparkles, SquareCheckBig } from "lucide-react";

export const APP_NAME = "Tasklane";

export const COLUMNS = ["To Do", "In Progress", "In Review", "Done"];

// Colored status dot per column
export const COLUMN_DOT = {
  "To Do": "bg-slate-400",
  "In Progress": "bg-brand-500",
  "In Review": "bg-amber-500",
  Done: "bg-emerald-500",
};

export const PRIORITIES = ["Low", "Medium", "High", "Critical"];
export const ISSUE_TYPES = ["Task", "Bug", "Feature"];
export const ROLES = ["Admin", "Manager", "Member"];

// Low = sky, Medium = amber, High = red, Critical = purple
export const PRIORITY_STYLES = {
  Low: {
    badge:
      "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-300 dark:ring-sky-400/25",
    dot: "bg-sky-500",
  },
  Medium: {
    badge:
      "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25",
    dot: "bg-amber-500",
  },
  High: {
    badge:
      "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-400/10 dark:text-red-300 dark:ring-red-400/25",
    dot: "bg-red-500",
  },
  Critical: {
    badge:
      "bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-400/10 dark:text-purple-300 dark:ring-purple-400/25",
    dot: "bg-purple-500",
  },
};

export const TYPE_ICONS = {
  Bug,
  Task: SquareCheckBig,
  Feature: Sparkles,
};

export const TYPE_COLORS = {
  Bug: "text-red-500 dark:text-red-400",
  Task: "text-sky-500 dark:text-sky-400",
  Feature: "text-violet-500 dark:text-violet-400",
};

export const ROLE_TONES = {
  Admin: "brand",
  Manager: "warning",
  Member: "neutral",
};
