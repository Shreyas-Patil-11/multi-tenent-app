import { useEffect, useId, useState } from "react";
import { Send, X } from "lucide-react";
import api from "../../api/axios";
import Modal from "../ui/Modal";
import Tabs from "../ui/Tabs";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import CommentList from "./CommentList";
import ActivityTimeline from "./ActivityTimeline";
import IssueMetaPanel from "./IssueMetaPanel";

export default function IssueDetailModal({
  issue,
  members,
  onClose,
  onIssueUpdated,
  incomingComment,
  incomingActivity
}) {
  const formId = `issue-edit-${useId().replace(/:/g, "")}`;

  const [form, setForm] = useState({
    title: issue.title,
    description: issue.description || "",
    priority: issue.priority,
    type: issue.type,
    assigneeId: issue.assigneeId || "",
  });

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activities, setActivities] = useState([]);
  const [activeTab, setActiveTab] = useState("comments");

  // Sync form if another teammate updates this issue via SignalR
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm({
      title: issue.title,
      description: issue.description || "",
      priority: issue.priority,
      type: issue.type,
      assigneeId: issue.assigneeId || "",
    });
  }, [issue]);

  // Fetch comments when modal opens
  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await api.get(`/issues/${issue.id}/comments`);
        setComments(res.data);
      } catch (err) {
        console.error("Failed to load comments:", err);
      }
    };
    fetchComments();
  }, [issue.id]);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const res = await api.get(`/issues/${issue.id}/activity`);
        setActivities(res.data);
      } catch (err) {
        console.error("Failed to load activity:", err);
      }
    };
    fetchActivity();
  }, [issue.id]);

  // Prepend live SignalR activity if it belongs to this issue
  useEffect(() => {
    if (incomingActivity && incomingActivity.issueId === issue.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActivities((prev) => {
        if (prev.some((a) => a.id === incomingActivity.id)) return prev;
        return [incomingActivity, ...prev];
      });
    }
  }, [incomingActivity, issue.id]);

  // Append live SignalR comment if it belongs to this issue
  useEffect(() => {
    if (incomingComment && incomingComment.issueId === issue.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setComments((prev) => {
        if (prev.some((c) => c.id === incomingComment.id)) return prev;
        return [...prev, incomingComment];
      });
    }
  }, [incomingComment, issue.id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await api.put(`/issues/${issue.id}`, {
        title: form.title,
        description: form.description,
        priority: form.priority,
        type: form.type,
        assigneeId: form.assigneeId ? Number(form.assigneeId) : null,
      });
      onIssueUpdated(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await api.post(`/issues/${issue.id}/comments`, {
        content: newComment,
      });
      setComments((prev) => {
        if (prev.some((c) => c.id === res.data.id)) return prev;
        return [...prev, res.data];
      });
      setNewComment("");
    } catch {
      setError("Failed to post comment.");
    }
  };

  const titleId = `${formId}-heading`;

  return (
    <Modal onClose={onClose} size="xl" labelledBy={titleId} className="h-[90vh] sm:h-[min(48rem,90vh)]">
      {(close) => (
        <>
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
            <span id={titleId} className="text-sm font-semibold text-brand-600 dark:text-brand-300">
              {issue.issueKey} • {issue.status}
            </span>
            <Button variant="ghost" size="icon" onClick={close} aria-label="Close" title="Close (Esc)">
              <X className="size-4.5" aria-hidden="true" />
            </Button>
          </div>

          {/* The edit form. Its fields live in both columns and attach via the form attribute. */}
          <form id={formId} onSubmit={handleSave} />

          {/* Body */}
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_17.5rem]">
            {/* Left column */}
            <div className="flex min-w-0 flex-col px-5 pt-5 lg:order-1">
              <div className="space-y-3">
                <Input
                  type="text"
                  form={formId}
                  aria-label="Title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="h-11 text-lg font-semibold"
                  required
                />
                <Textarea
                  rows={4}
                  form={formId}
                  aria-label="Description"
                  placeholder="Add a detailed description..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
                {error && <Alert>{error}</Alert>}
              </div>

              <div className="mt-6 flex min-h-0 flex-1 flex-col">
                <Tabs
                  active={activeTab}
                  onChange={setActiveTab}
                  tabs={[
                    { id: "comments", label: "Comments", count: comments.length },
                    { id: "activity", label: "Activity", count: activities.length },
                  ]}
                />

                <div className="flex-1 py-4">
                  {activeTab === "comments" ? (
                    <CommentList comments={comments} />
                  ) : (
                    <ActivityTimeline activities={activities} />
                  )}
                </div>

                {activeTab === "comments" && (
                  <form
                    onSubmit={handleAddComment}
                    className="sticky bottom-0 -mx-5 flex gap-2 border-t border-slate-200 bg-white/95 px-5 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95"
                  >
                    <Input
                      type="text"
                      placeholder="Write a comment..."
                      aria-label="Write a comment"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      wrapperClassName="flex-1"
                    />
                    <Button type="submit" variant="secondary">
                      <Send className="size-4" aria-hidden="true" />
                      Post
                    </Button>
                  </form>
                )}
              </div>
            </div>

            {/* Right column: metadata */}
            <aside className="border-t border-slate-200 bg-slate-50/70 p-5 lg:order-2 lg:border-t-0 lg:border-l dark:border-slate-800 dark:bg-slate-950/40">
              <IssueMetaPanel
                issue={issue}
                form={form}
                onChange={setForm}
                members={members}
                formId={formId}
              />
            </aside>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-end border-t border-slate-200 px-5 py-3 dark:border-slate-800">
            <Button type="submit" form={formId} loading={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
