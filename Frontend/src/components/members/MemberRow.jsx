import { Trash2 } from "lucide-react";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { ROLES, ROLE_TONES } from "../../utils/constants";

export default function MemberRow({ member, isAdmin, onRoleChange, onRemove }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={member.fullName} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {member.fullName}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{member.email}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {isAdmin ? (
          <>
            <Select
              size="sm"
              aria-label={`Role for ${member.fullName}`}
              value={member.role}
              onChange={(e) => onRoleChange(e.target.value)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
            <Button
              variant="danger"
              size="sm"
              onClick={onRemove}
              aria-label={`Remove ${member.fullName}`}
              title="Remove member"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Remove
            </Button>
          </>
        ) : (
          <Badge tone={ROLE_TONES[member.role] || "neutral"}>{member.role}</Badge>
        )}
      </div>
    </li>
  );
}
