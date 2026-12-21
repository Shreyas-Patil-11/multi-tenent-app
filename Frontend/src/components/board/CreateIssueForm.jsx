import { Plus } from "lucide-react";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { ISSUE_TYPES, PRIORITIES } from "../../utils/constants";

export default function CreateIssueForm({ form, onChange, onSubmit }) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <Input
        type="text"
        placeholder="Issue title (e.g., Fix login redirect bug)"
        aria-label="Issue title"
        value={form.title}
        onChange={(e) => onChange({ ...form, title: e.target.value })}
        wrapperClassName="min-w-56 flex-[2]"
        required
      />
      <Select
        aria-label="Issue type"
        value={form.type}
        onChange={(e) => onChange({ ...form, type: e.target.value })}
      >
        {ISSUE_TYPES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Issue priority"
        value={form.priority}
        onChange={(e) => onChange({ ...form, priority: e.target.value })}
      >
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </Select>
      <Button type="submit">
        <Plus className="size-4" aria-hidden="true" />
        New Issue
      </Button>
    </form>
  );
}
