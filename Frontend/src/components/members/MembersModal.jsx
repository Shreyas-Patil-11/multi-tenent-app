import { useEffect, useState } from "react";
import { X } from "lucide-react";
import api from "../../api/axios";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import Skeleton from "../ui/Skeleton";
import MemberRow from "./MemberRow";

export default function MembersModal({ org, onClose }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = org.role === "Admin";

  const fetchMembers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/organizations/${org.id}/members`);
      setMembers(res.data);
    } catch {
      setError("Failed to load members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMembers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [org.id]);

  const handleRoleChange = async (targetUserId, newRole) => {
    setError("");
    try {
      await api.patch(`/organizations/${org.id}/members/${targetUserId}/role`, {
        role: newRole,
      });
      setMembers((prev) =>
        prev.map((m) => (m.userId === targetUserId ? { ...m, role: newRole } : m))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role.");
    }
  };

  const handleRemoveMember = async (targetUserId) => {
    setError("");
    try {
      await api.delete(`/organizations/${org.id}/members/${targetUserId}`);
      setMembers((prev) => prev.filter((m) => m.userId !== targetUserId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove member.");
    }
  };

  return (
    <Modal onClose={onClose} size="md" labelledBy="members-modal-title">
      {(close) => (
        <>
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <h3 id="members-modal-title" className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
              {org.name} — Members
            </h3>
            <Button variant="ghost" size="icon" onClick={close} aria-label="Close" title="Close (Esc)">
              <X className="size-4.5" aria-hidden="true" />
            </Button>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5">
            {error && <Alert>{error}</Alert>}

            {loading ? (
              <div role="status" className="space-y-2.5">
                <span className="sr-only">Loading members...</span>
                {[0, 1, 2].map((n) => (
                  <Skeleton key={n} className="h-[62px] rounded-xl" />
                ))}
              </div>
            ) : (
              <ul className="space-y-2.5">
                {members.map((m) => (
                  <MemberRow
                    key={m.userId}
                    member={m}
                    isAdmin={isAdmin}
                    onRoleChange={(newRole) => handleRoleChange(m.userId, newRole)}
                    onRemove={() => handleRemoveMember(m.userId)}
                  />
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
