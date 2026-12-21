import { useEffect, useState } from "react";
import api from "../../api/axios";
import * as signalR from "@microsoft/signalr";
import IssueDetailModal from "../issue/IssueDetailModal";
import ProjectHeader from "../project/ProjectHeader";
import CreateIssueForm from "./CreateIssueForm";
import FilterBar from "./FilterBar";
import KanbanColumn from "./KanbanColumn";
import IssueCard from "./IssueCard";
import Alert from "../ui/Alert";
import Skeleton from "../ui/Skeleton";
import { COLUMNS } from "../../utils/constants";

function BoardSkeleton() {
  return (
    <div role="status" className="grid auto-cols-[minmax(15rem,1fr)] grid-flow-col gap-4 overflow-x-auto pb-2">
      <span className="sr-only">Loading board...</span>
      {COLUMNS.map((status) => (
        <div key={status} className="min-h-[26rem] space-y-2.5 rounded-2xl bg-slate-100/70 p-2.5 dark:bg-slate-900/60">
          <Skeleton className="mx-1.5 my-2 h-4 w-24" />
          {[0, 1, 2].map((n) => (
            <div key={n} className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-16 rounded-full" />
                <Skeleton className="size-6 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function KanbanBoard({ project }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draggedIssueId, setDraggedIssueId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null); // styling only
  const [members, setMembers] = useState([]);
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [incomingComment, setIncomingComment] = useState(null);
  const [incomingActivity, setIncomingActivity] = useState(null);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [assigneeFilter, setAssigneeFilter] = useState("All");

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    type: "Task",
  });

  const fetchIssues = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/issues?projectId=${project.id}`);
      setIssues(res.data);
    } catch {
      setError("Failed to load issues.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (project?.id) fetchIssues();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  useEffect(() => {
    if (!project?.organizationId) return;
    api
      .get(`/organizations/${project.organizationId}/members`)
      .then((res) => setMembers(res.data))
      .catch((err) => console.error("Failed to load members:", err));
  }, [project?.organizationId]);

  const handleCreateIssue = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) return;

    try {
      const res = await api.post("/issues", {
        projectId: project.id,
        title: form.title,
        description: form.description,
        priority: form.priority,
        type: form.type,
      });
      setIssues((prev) => {
        if (prev.some((i) => i.id === res.data.id)) return prev;
        return [res.data, ...prev];
      });
      setForm({ title: "", description: "", priority: "Medium", type: "Task" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create issue.");
    }
  };

  useEffect(() => {
    if (!project?.id) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl("http://localhost:5240/hubs/board", {
        accessTokenFactory: () => localStorage.getItem("token") || "",
      })
      .withAutomaticReconnect()
      .build();

    connection.on("IssueCreated", (newIssue) => {
      setIssues((prev) => {
        if (prev.some((i) => i.id === newIssue.id)) return prev;
        return [newIssue, ...prev];
      });
    });

    connection.on("IssueStatusUpdated", ({ id, status }) => {
      setIssues((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    });

    connection.on("IssueDeleted", (deletedId) => {
      setIssues((prev) => prev.filter((item) => item.id !== deletedId));
    });

    connection.on("IssueUpdated", (updatedIssue) => {
      setIssues((prev) =>
        prev.map((item) => (item.id === updatedIssue.id ? updatedIssue : item))
      );
    });

    connection.on("CommentAdded", (comment) => {
      setIncomingComment(comment);
    });

    connection.on("ActivityAdded", (activity) => {
      setIncomingActivity(activity);
    });

    connection
      .start()
      .then(() => connection.invoke("JoinProject", project.id.toString()))
      .catch((err) => console.error("SignalR connection error:", err));

    return () => {
      connection
        .invoke("LeaveProject", project.id.toString())
        .catch(() => {})
        .finally(() => connection.stop());
    };
  }, [project?.id]);

  const handleStatusChange = async (issueId, newStatus) => {
    const previousIssues = [...issues];

    setIssues((prev) =>
      prev.map((item) => (item.id === issueId ? { ...item, status: newStatus } : item))
    );

    try {
      await api.patch(`/issues/${issueId}/status`, { status: newStatus });
    } catch {
      setIssues(previousIssues);
      setError("Failed to update issue status.");
    }
  };

  const handleDeleteIssue = async (issueId) => {
    try {
      await api.delete(`/issues/${issueId}`);
      setIssues((prev) => prev.filter((item) => item.id !== issueId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete issue.");
    }
  };

  const onDragStart = (e, issueId) => {
    setDraggedIssueId(issueId);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const onDrop = (e, targetStatus) => {
    e.preventDefault();
    setDragOverStatus(null);
    if (!draggedIssueId) return;

    const issue = issues.find((i) => i.id === draggedIssueId);
    if (issue && issue.status !== targetStatus) {
      handleStatusChange(draggedIssueId, targetStatus);
    }
    setDraggedIssueId(null);
  };

  const filteredIssues = issues.filter((issue) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      issue.title.toLowerCase().includes(query) ||
      issue.issueKey.toLowerCase().includes(query);

    const matchesPriority =
      priorityFilter === "All" || issue.priority === priorityFilter;

    const matchesType = typeFilter === "All" || issue.type === typeFilter;

    const matchesAssignee =
      assigneeFilter === "All" ||
      (assigneeFilter === "Unassigned"
        ? !issue.assigneeId
        : issue.assigneeId === Number(assigneeFilter));

    return matchesSearch && matchesPriority && matchesType && matchesAssignee;
  });

  const hasActiveFilters =
    search.trim() !== "" ||
    priorityFilter !== "All" ||
    typeFilter !== "All" ||
    assigneeFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setPriorityFilter("All");
    setTypeFilter("All");
    setAssigneeFilter("All");
  };

  const selectedIssue = issues.find((i) => i.id === selectedIssueId);

  return (
    <div className="space-y-5">
      <ProjectHeader project={project} issues={issues} loading={loading} />

      {/* Create Issue Form */}
      <CreateIssueForm form={form} onChange={setForm} onSubmit={handleCreateIssue} />

      {/* Search & Filter Bar */}
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        assigneeFilter={assigneeFilter}
        onAssigneeChange={setAssigneeFilter}
        members={members}
        hasActiveFilters={hasActiveFilters}
        onClear={clearFilters}
      />

      {error && <Alert>{error}</Alert>}

      {loading ? (
        <BoardSkeleton />
      ) : (
        /* 4-Column Kanban Grid (scrolls horizontally on small screens) */
        <div className="grid auto-cols-[minmax(15rem,1fr)] grid-flow-col items-start gap-4 overflow-x-auto pb-2">
          {COLUMNS.map((status) => {
            const columnIssues = filteredIssues.filter((i) => i.status === status);

            return (
              <KanbanColumn
                key={status}
                status={status}
                count={columnIssues.length}
                isDropTarget={Boolean(draggedIssueId) && dragOverStatus === status}
                onDragOver={(e) => {
                  onDragOver(e);
                  setDragOverStatus(status);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setDragOverStatus(null);
                }}
                onDrop={(e) => onDrop(e, status)}
              >
                {columnIssues.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    dimmed={draggedIssueId === issue.id && dragOverStatus !== null}
                    onDragStart={(e) => onDragStart(e, issue.id)}
                    onDragEnd={() => setDragOverStatus(null)}
                    onOpen={() => setSelectedIssueId(issue.id)}
                    onDelete={() => handleDeleteIssue(issue.id)}
                  />
                ))}
              </KanbanColumn>
            );
          })}
        </div>
      )}

      {selectedIssue && (
        <IssueDetailModal
          issue={selectedIssue}
          members={members}
          incomingComment={incomingComment}
          incomingActivity={incomingActivity}
          onClose={() => setSelectedIssueId(null)}
          onIssueUpdated={(updated) => {
            setIssues((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            );
          }}
        />
      )}
    </div>
  );
}
