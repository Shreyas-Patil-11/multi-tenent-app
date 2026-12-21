import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, Sparkles } from "lucide-react";
import api from "../api/axios";
import KanbanBoard from "../components/board/KanbanBoard";
import MembersModal from "../components/members/MembersModal";
import AppShell from "../components/layout/AppShell";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import CreateProjectForm from "../components/project/CreateProjectForm";
import Alert from "../components/ui/Alert";
import EmptyState from "../components/ui/EmptyState";
import Spinner from "../components/ui/Spinner";
import { useTheme } from "../utils/theme";

export default function Dashboard() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const rawUser = localStorage.getItem("user");
  const user = rawUser && rawUser !== "undefined" ? JSON.parse(rawUser) : {};

  // Organization state
  const [orgs, setOrgs] = useState([]);
  const [activeOrg, setActiveOrg] = useState(null);
  const [newOrgName, setNewOrgName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [orgError, setOrgError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showMembersModal, setShowMembersModal] = useState(false);

  // Project state
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [projectForm, setProjectForm] = useState({ name: "", key: "", description: "" });
  const [projectError, setProjectError] = useState("");

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const fetchOrganizations = async () => {
    try {
      const res = await api.get("/organizations");
      setOrgs(res.data);

      const savedOrgId = Number(localStorage.getItem("activeOrgId"));
      const found = res.data.find((o) => o.id === savedOrgId) || res.data[0] || null;
      setActiveOrg(found);
      if (found) localStorage.setItem("activeOrgId", found.id);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async (organizationId) => {
    try {
      const res = await api.get(`/projects?organizationId=${organizationId}`);
      setProjects(res.data);
      setActiveProject(res.data[0] || null);
    } catch (err) {
      console.error("Failed to fetch projects:", err);
      setProjects([]);
      setActiveProject(null);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrganizations();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-fetch projects whenever the user switches workspaces
  useEffect(() => {
    if (activeOrg?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchProjects(activeOrg.id);
    } else {
      setProjects([]);
      setActiveProject(null);
    }
  }, [activeOrg?.id]);

  const handleSelectOrg = (orgId) => {
    const selected = orgs.find((o) => o.id === Number(orgId));
    setActiveOrg(selected);
    setProjectError("");
    if (selected) localStorage.setItem("activeOrgId", selected.id);
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    setOrgError("");
    if (!newOrgName.trim()) return;

    try {
      const res = await api.post("/organizations", { name: newOrgName });
      const created = res.data;
      setOrgs((prev) => [...prev, created]);
      setActiveOrg(created);
      localStorage.setItem("activeOrgId", created.id);
      setNewOrgName("");
    } catch (err) {
      setOrgError(err.response?.data?.message || "Failed to create organization.");
    }
  };

  const handleJoinOrg = async (e) => {
    e.preventDefault();
    setOrgError("");
    if (!inviteCode.trim()) return;

    try {
      const res = await api.post("/organizations/join", { inviteCode });
      const joined = res.data;
      setOrgs((prev) => [...prev, joined]);
      setActiveOrg(joined);
      localStorage.setItem("activeOrgId", joined.id);
      setInviteCode("");
    } catch (err) {
      setOrgError(err.response?.data?.message || "Failed to join organization.");
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setProjectError("");
    if (!activeOrg || !projectForm.name.trim() || !projectForm.key.trim()) return;

    try {
      const res = await api.post("/projects", {
        organizationId: activeOrg.id,
        name: projectForm.name,
        key: projectForm.key.toUpperCase(),
        description: projectForm.description,
      });
      const created = res.data;
      setProjects((prev) => [created, ...prev]);
      setActiveProject(created);
      setProjectForm({ name: "", key: "", description: "" });
    } catch (err) {
      setProjectError(err.response?.data?.message || "Failed to create project.");
    }
  };

  const canManageProjects = activeOrg?.role === "Admin" || activeOrg?.role === "Manager";

  if (loading)
    return (
      <div
        role="status"
        className="flex min-h-screen items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400"
      >
        <Spinner className="size-5 text-brand-600 dark:text-brand-400" />
        Loading workspaces...
      </div>
    );

  return (
    <AppShell
      sidebar={(shell) => (
        <Sidebar
          {...shell}
          orgs={orgs}
          activeOrg={activeOrg}
          onSelectOrg={handleSelectOrg}
          projects={projects}
          activeProject={activeProject}
          onSelectProject={setActiveProject}
          newOrgName={newOrgName}
          onNewOrgNameChange={setNewOrgName}
          onCreateOrg={handleCreateOrg}
          inviteCode={inviteCode}
          onInviteCodeChange={setInviteCode}
          onJoinOrg={handleJoinOrg}
          orgError={orgError}
          user={user}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}
    >
      <div className="mx-auto w-full max-w-[1400px]">
        {activeOrg ? (
          <div className="space-y-6">
            <Header org={activeOrg} onManageMembers={() => setShowMembersModal(true)} />

            {/* Create Project Form (Admins & Managers only) */}
            {canManageProjects && (
              <CreateProjectForm
                form={projectForm}
                onChange={setProjectForm}
                onSubmit={handleCreateProject}
                hasProjects={projects.length > 0}
              />
            )}

            {projectError && <Alert>{projectError}</Alert>}

            {/* Active Project View */}
            {activeProject ? (
              <KanbanBoard project={activeProject} />
            ) : (
              <EmptyState icon={FolderKanban} title="No project selected">
                {canManageProjects
                  ? "Create your first project above to start tracking issues."
                  : "No projects in this workspace yet. Ask an Admin to create one."}
              </EmptyState>
            )}
          </div>
        ) : (
          <EmptyState icon={Sparkles} title={<>Welcome, {user.fullName}!</>} className="mt-10">
            Create a new workspace or join an existing one from the left sidebar to get started.
          </EmptyState>
        )}
      </div>

      {showMembersModal && activeOrg && (
        <MembersModal org={activeOrg} onClose={() => setShowMembersModal(false)} />
      )}
    </AppShell>
  );
}
