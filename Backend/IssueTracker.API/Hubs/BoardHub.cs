using System.Security.Claims;
using IssueTracker.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;


namespace IssueTracker.API.Hubs
{

    [Authorize]
    public class BoardHub : Hub
    {

        private readonly AppDbContext _context;

        public BoardHub(AppDbContext context)
        {
            _context = context;
        }
        public async Task JoinProject(string projectId)
        {
            if (!int.TryParse(projectId, out var pid))
                throw new HubException("Invalid project ID.");

            var userId = int.Parse(Context.User!.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var project = await _context.Projects.FindAsync(pid);
            if (project == null)
                throw new HubException("Project not found.");

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == project.OrganizationId && om.UserId == userId);

            if (!isMember)
                throw new HubException("Forbidden: Not a member of this workspace.");

            await Groups.AddToGroupAsync(Context.ConnectionId, $"project-{projectId}");
        }

        public async Task LeaveProject(string projectId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"project-{projectId}");
        }
    }
}
