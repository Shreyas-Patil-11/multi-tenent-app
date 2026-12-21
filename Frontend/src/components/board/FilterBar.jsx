import { Search, X } from "lucide-react";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { ISSUE_TYPES, PRIORITIES } from "../../utils/constants";

export default function FilterBar({
  search,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  typeFilter,
  onTypeChange,
  assigneeFilter,
  onAssigneeChange,
  members,
  hasActiveFilters,
  onClear,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        type="text"
        icon={Search}
        placeholder="Search by title or key (e.g., WEB-1)..."
        aria-label="Search issues"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        wrapperClassName="min-w-56 flex-1 sm:max-w-sm"
        className="rounded-full"
      />

      <Select
        size="sm"
        pill
        aria-label="Filter by priority"
        value={priorityFilter}
        onChange={(e) => onPriorityChange(e.target.value)}
      >
        <option value="All">Priority: All</option>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </Select>

      <Select
        size="sm"
        pill
        aria-label="Filter by type"
        value={typeFilter}
        onChange={(e) => onTypeChange(e.target.value)}
      >
        <option value="All">Type: All</option>
        {ISSUE_TYPES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </Select>

      <Select
        size="sm"
        pill
        aria-label="Filter by assignee"
        value={assigneeFilter}
        onChange={(e) => onAssigneeChange(e.target.value)}
      >
        <option value="All">Assignee: All</option>
        <option value="Unassigned">Unassigned</option>
        {members.map((m) => (
          <option key={m.userId} value={m.userId}>
            {m.fullName}
          </option>
        ))}
      </Select>

      {hasActiveFilters && (
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          <X className="size-3.5" aria-hidden="true" />
          Clear
        </Button>
      )}
    </div>
  );
}
