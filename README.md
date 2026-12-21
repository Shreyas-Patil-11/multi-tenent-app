# Enterprise Multi-Tenant Issue Tracker

A full-stack, multi-tenant SaaS Issue Tracker built with **ASP.NET Core Web API**, **React**, **SQL Server**, and **SignalR**. Designed with enterprise architecture principles including strict tenant isolation, Role-Based Access Control (RBAC), transactional issue numbering, real-time board synchronization, and automated audit logging.

![.NET](https://img.shields.io/badge/.NET-ASP.NET%20Core-512BD4?style=flat-square&logo=dotnet)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![SQL Server](https://img.shields.io/badge/Database-SQL%20Server-CC2927?style=flat-square&logo=microsoftsqlserver)
![SignalR](https://img.shields.io/badge/Real--Time-SignalR-0078D4?style=flat-square)
![xUnit](https://img.shields.io/badge/Testing-xUnit-15803D?style=flat-square)

---

## Key Features

### Multi-Tenancy & RBAC
- **Isolated Workspaces (Organizations):** Users can create workspaces (auto-assigned as `Admin`) or join existing ones via unique invite codes (assigned as `Member`).
- **Role-Based Access Control:** Enforces `Admin`, `Manager`, and `Member` permissions across both API endpoints and UI views.
- **Member Management:** Admins can promote/demote roles and remove members via the **Members Modal**, with built-in server-side protection against demoting or removing the last Admin.

### Real-Time Kanban & Issue Tracking
- **4-Column Kanban Board:** Native drag-and-drop across `To Do`, `In Progress`, `In Review`, and `Done` with optimistic UI updates and automatic rollback on failure.
- **Authenticated SignalR Sync:** Live project-scoped WebSocket updates (`IssueCreated`, `IssueUpdated`, `IssueStatusUpdated`, `IssueDeleted`, `CommentAdded`, `ActivityAdded`) keep all connected teammates in sync without refreshing.
- **Transactional Issue Keys:** Per-project `NextIssueNumber` counters incremented inside database transactions guarantee unique, sequential keys (e.g., `WEB-1`, `WEB-2`) even after deletions or concurrent requests.
- **Issue Detail Modal:** Full issue editing, workspace-member assignment, live comment threads, and an automatic **Activity / Audit Log** timeline recording every status change, reassignment, and update.
- **Instant Search & Filtering:** Filter the board in real time by keyword (title or issue key), priority, type, or assignee.

### Modular Frontend Architecture
- **Component-Driven UI:** Cleanly separated into reusable UI primitives (`components/ui/`), layout shells (`AppShell`, `Sidebar`, `Header`), and feature modules (`board`, `issue`, `members`, `project`, `auth`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | ASP.NET Core Web API, C#, Entity Framework Core, JWT Bearer Auth |
| **Real-Time** | ASP.NET Core SignalR (`BoardHub`), `@microsoft/signalr` |
| **Database** | Microsoft SQL Server (Code-First Migrations) |
| **Frontend** | React, Vite, React Router, Axios |
| **Testing** | xUnit, EF Core In-Memory Provider |

---

## Project Structure

```text
├── IssueTracker.API/              # ASP.NET Core Web API
│   ├── Controllers/               # Auth, Organizations, Projects, Issues
│   ├── Data/                      # AppDbContext & EF Core Migrations
│   ├── DTOs/                      # Request & Response Data Transfer Objects
│   ├── Hubs/                      # BoardHub.cs (Authenticated SignalR Hub)
│   ├── Models/                    # User, Organization, OrganizationMember, Projects, Issue, IssueComment, ActivityLog
│   └── Program.cs                 # DI, JWT, CORS, and SignalR configuration
│
├── IssueTracker.Tests/            # xUnit Test Suite
│   └── ProjectsControllerTests.cs # Tenant isolation, RBAC & key validation tests
│
└── Frontend/                      # React + Vite Client
    └── src/
        ├── api/                   # Axios instance with JWT interceptor
        ├── components/
        │   ├── auth/              # AuthLayout, AuthCard, PasswordInput
        │   ├── board/             # KanbanBoard, KanbanColumn, IssueCard, FilterBar, CreateIssueForm
        │   ├── issue/             # IssueDetailModal, IssueMetaPanel, CommentList, ActivityTimeline
        │   ├── layout/            # AppShell, Header, Sidebar
        │   ├── members/           # MembersModal, MemberRow
        │   ├── project/           # ProjectHeader, CreateProjectForm
        │   └── ui/                # Button, Input, Select, Modal, Badge, Tabs, Avatar, Alert, Skeleton, Spinner
        ├── pages/                 # Dashboard, Login, Register
        └── utils/                 # cn, constants, theme, fieldStyles, initials
```

---

## Security & Engineering Highlights

- **Zero Secrets in Source Control:** JWT signing keys are stored in .NET **User Secrets** locally and injected via environment variables in production.
- **Secured SignalR WebSockets:** `BoardHub` is protected with `[Authorize]`, extracts JWTs from the SignalR `access_token` query string via `JwtBearerEvents.OnMessageReceived`, and verifies organization membership before allowing a client to join any project group.
- **Strict Input Validation:** Issue `Status`, `Priority`, and `Type` values are validated server-side against strict allow-lists.
- **SQL Server Cascade Safety:** Secondary foreign keys (`Reporter`, `Assignee`, `Author`, `ActivityLog.User`) use `DeleteBehavior.NoAction` to prevent multiple cascade path conflicts.

---

## API & SignalR Reference

### REST Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT |
| `GET / POST` | `/api/organizations` | Auth | List user workspaces / Create workspace |
| `POST` | `/api/organizations/join` | Auth | Join a workspace via invite code |
| `GET` | `/api/organizations/{id}/members` | Member | List workspace members |
| `PATCH` | `/api/organizations/{orgId}/members/{uid}/role` | Admin | Update a member's role |
| `DELETE` | `/api/organizations/{orgId}/members/{uid}` | Admin | Remove a member from the workspace |
| `GET / POST` | `/api/projects` | Member / Admin+ | List workspace projects / Create project |
| `GET / POST` | `/api/issues` | Member | List project issues / Create issue (transactional) |
| `PUT / DELETE` | `/api/issues/{id}` | Member / Reporter+ | Update issue details / Delete issue |
| `PATCH` | `/api/issues/{id}/status` | Member | Move issue across Kanban columns |
| `GET / POST` | `/api/issues/{id}/comments` | Member | Fetch or post issue comments |
| `GET` | `/api/issues/{id}/activity` | Member | Fetch chronological audit log |

### SignalR Hub (`/hubs/board`)
- **Client → Server:** `JoinProject(projectId)`, `LeaveProject(projectId)`
- **Server → Client:** `IssueCreated`, `IssueUpdated`, `IssueStatusUpdated`, `IssueDeleted`, `CommentAdded`, `ActivityAdded`

---

## Getting Started

### Prerequisites
- [.NET SDK](https://dotnet.microsoft.com/download)
- [Node.js (v18+)](https://nodejs.org/)
- [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (LocalDB or Express)

### 1. Backend Setup (`IssueTracker.API`)
```bash
cd IssueTracker.API

# Configure your JWT signing key in User Secrets (minimum 32 characters)
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "YourSuperLongRandomSecretKeyAtLeast32Chars!"

# Apply Entity Framework Core migrations
dotnet ef database update

# Run the API (default: http://localhost:5240)
dotnet run
```

### 2. Frontend Setup (`Frontend`)
```bash
cd Frontend

# Install dependencies
npm install

# Start the Vite development server (default: http://localhost:5173)
npm run dev
```

### 3. Running Unit Tests (`IssueTracker.Tests`)
```bash
dotnet test
```

---

## License

This project is open-source and available under the [MIT License](LICENSE).