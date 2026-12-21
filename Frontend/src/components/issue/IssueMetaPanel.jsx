import Avatar from "../ui/Avatar";
import Select from "../ui/Select";
import { ISSUE_TYPES, PRIORITIES, COLUMN_DOT } from "../../utils/constants";
import { cn } from "../../utils/cn";

function Row({ label, htmlFor, children }) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function StaticRow({ label, children }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
        {label}
      </p>
      {children}
    </div>
  );
}

// The selects belong to the edit form (formId) even though they render in this sidebar.
export default function IssueMetaPanel({ issue, form, onChange, members, formId }) {
  return (
    <div className="space-y-5">
      <Row label="Type" htmlFor={`${formId}-type`}>
        <Select
          id={`${formId}-type`}
          form={formId}
          value={form.type}
          onChange={(e) => onChange({ ...form, type: e.target.value })}
        >
          {ISSUE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </Row>

      <Row label="Priority" htmlFor={`${formId}-priority`}>
        <Select
          id={`${formId}-priority`}
          form={formId}
          value={form.priority}
          onChange={(e) => onChange({ ...form, priority: e.target.value })}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </Select>
      </Row>

      <Row label="Assignee" htmlFor={`${formId}-assignee`}>
        <Select
          id={`${formId}-assignee`}
          form={formId}
          value={form.assigneeId}
          onChange={(e) => onChange({ ...form, assigneeId: e.target.value })}
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.userId} value={m.userId}>
              {m.fullName}
            </option>
          ))}
        </Select>
      </Row>

      <hr className="border-slate-200 dark:border-slate-800" />

      <StaticRow label="Reporter">
        <div className="flex items-center gap-2">
          <Avatar name={issue.reporterName} size="sm" />
          <span className="text-sm text-slate-800 dark:text-slate-200">
            <span className="sr-only">Reported by </span>
            {issue.reporterName}
          </span>
        </div>
      </StaticRow>

      <StaticRow label="Status">
        <div className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
          <span
            className={cn("size-2 rounded-full", COLUMN_DOT[issue.status] || "bg-slate-400")}
            aria-hidden="true"
          />
          {issue.status}
        </div>
      </StaticRow>
    </div>
  );
}
