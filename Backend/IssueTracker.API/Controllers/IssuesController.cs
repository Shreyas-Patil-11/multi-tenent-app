using System.Security.Claims;
using IssueTracker.API.Data;
using IssueTracker.API.DTOs;
using IssueTracker.API.Hubs;
using IssueTracker.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace IssueTracker.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class IssuesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<BoardHub> _hubContext;

        private static readonly HashSet<string> AllowedStatuses = new() { "To Do", "In Progress", "In Review", "Done" };
        private static readonly HashSet<string> AllowedPriorities = new() { "Low", "Medium", "High", "Critical" };
        private static readonly HashSet<string> AllowedTypes = new() { "Task", "Bug", "Feature" };

        public IssuesController(AppDbContext context, IHubContext<BoardHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        private int GetCurrentUser()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
        }

        [HttpGet]
        public async Task<IActionResult> GetIssue(
            [FromQuery] int projectId
            )
        {
            var userId = GetCurrentUser();

            var project = await _context.Projects.FindAsync(projectId);

            if(project == null)
            {
                return NotFound(new { message = "Project Not Found" });
            }

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == project.OrganizationId && om.UserId == userId);

            if (!isMember)
            {
                return Forbid();
            }

            var issue = await _context.Issues
                .Where(i => i.ProjectId == projectId)
                .OrderByDescending(i => i.CreatedAt)
                .Select(i => new IssueResponseDto
                {
                    Id = i.Id,
                    IssueKey = i.IssueKey,
                    Title = i.Title,
                    Description = i.Description,
                    Status = i.Status,
                    Priority = i.Priority,
                    Type = i.Type,
                    ProjectId = i.ProjectId,
                    ReporterName = i.Reporter.FullName,
                    AssigneeName = i.Assignee != null ? i.Assignee.FullName : null,
                    AssigneeId = i.AssigneeId,
                    CreatedAt = i.CreatedAt
                })
                .ToListAsync();

            return Ok(issue);
        }

        //[HttpPost]        

        //public async Task<IActionResult> CreateIssue(CreateIssueDtos dto)
        //{
        //    var userId = GetCurrentUser();

        //    var project = await _context.Projects.FindAsync(dto.ProjectId);

        //    if(project == null)
        //    {
        //        return NotFound(new { message = "Project not Found" });
        //    }

        //    var isMember = await _context.OrganizationMembers
        //        .AnyAsync(om => om.OrganizationId == project.OrganizationId && om.UserId == userId);

        //    if (!isMember)
        //    {
        //        return Forbid();
        //    }

        //    var issueCount = await _context.Issues.CountAsync(i => i.ProjectId == dto.ProjectId);
        //    var issueKey = $"{project.Key}-{issueCount + 1}";

        //    var issue = new Issue
        //    {
        //        IssueKey = issueKey,
        //        Title = dto.Title.Trim(),
        //        Description = dto.Description.Trim(),
        //        Status = "To Do",
        //        Priority = dto.Priority,
        //        Type = dto.Type,
        //        OrganizationId = project.OrganizationId,
        //        ProjectId = project.Id,
        //        ReporterId = userId,
        //        AssigneeId = dto.AssigneeId
        //    };

        //    _context.Issues.Add(issue); 
        //    await _context.SaveChangesAsync();

        //    await LogActivityAsync(issue.Id, issue.ProjectId, userId,$"created issue {issue.IssueKey}");

        //    var reporter = await _context.Users.FindAsync(userId);
        //    var response = new IssueResponseDto
        //    {
        //        Id = issue.Id,
        //        IssueKey = issue.IssueKey,
        //        Title = issue.Title,
        //        Description = issue.Description,
        //        Status = issue.Status,
        //        Priority = issue.Priority,
        //        Type = issue.Type,
        //        ProjectId = issue.ProjectId,
        //        ReporterName = reporter?.FullName ?? "Unknown",
        //        AssigneeName = null,
        //        CreatedAt = issue.CreatedAt
        //    };

        //    await _hubContext.Clients.Group($"project-{issue.ProjectId}")
        //        .SendAsync("IssueCreated", response);

        //    return Ok(response);
        //}


        [HttpPost]
        public async Task<IActionResult> CreateIssue(CreateIssueDtos dto)
        {
            if (!AllowedPriorities.Contains(dto.Priority))
                return BadRequest(new { message = "Invalid priority value." });

            if (!AllowedTypes.Contains(dto.Type))
                return BadRequest(new { message = "Invalid issue type." });


            await using var transaction = await _context.Database.BeginTransactionAsync();

            var userId = GetCurrentUser();

            var project = await _context.Projects
                .FirstOrDefaultAsync(p => p.Id == dto.ProjectId);

            if (project == null)
            {
                return NotFound(new { message = "Project not found." });
            }

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == project.OrganizationId
                             && om.UserId == userId);

            if (!isMember)
            {
                return Forbid();
            }

            // Generate issue key using NextIssueNumber
            var issueKey = $"{project.Key}-{project.NextIssueNumber}";
            project.NextIssueNumber++;

            var issue = new Issue
            {
                IssueKey = issueKey,
                Title = dto.Title.Trim(),
                Description = dto.Description.Trim(),
                Status = "To Do",
                Priority = dto.Priority,
                Type = dto.Type,
                OrganizationId = project.OrganizationId,
                ProjectId = project.Id,
                ReporterId = userId,
                AssigneeId = dto.AssigneeId
            };

            _context.Issues.Add(issue);

            // Save issue and updated project issue number
            await _context.SaveChangesAsync();

            // Log issue activity
            await LogActivityAsync(
                issue.Id,
                issue.ProjectId,
                userId,
                $"created issue {issue.IssueKey}"
            );

            var reporter = await _context.Users.FindAsync(userId);

            var response = new IssueResponseDto
            {
                Id = issue.Id,
                IssueKey = issue.IssueKey,
                Title = issue.Title,
                Description = issue.Description,
                Status = issue.Status,
                Priority = issue.Priority,
                Type = issue.Type,
                ProjectId = issue.ProjectId,
                ReporterName = reporter?.FullName ?? "Unknown",
                AssigneeName = null,
                CreatedAt = issue.CreatedAt
            };

            // Commit transaction
            await transaction.CommitAsync();

            // Notify connected clients
            await _hubContext.Clients
                .Group($"project-{issue.ProjectId}")
                .SendAsync("IssueCreated", response);

            return Ok(response);
        }


        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus (int id, UpdateIssueStatusDto dto)
        {
            var userId = GetCurrentUser();

            if (!AllowedStatuses.Contains(dto.Status))
                return BadRequest(new { message = "Invalid status value." });

            var issue = await _context.Issues.FindAsync(id);

            if(issue == null)
            {
                return NotFound(new { message = "Issue not Found" });
            }

            var isMember = await _context.OrganizationMembers
                .AnyAsync(x => x.OrganizationId == issue.OrganizationId && x.UserId== userId);

            if (!isMember)
            {
                return Forbid();
            }

            var oldStatus = issue.Status;
            issue.Status = dto.Status;
            await _context.SaveChangesAsync();

            await LogActivityAsync(issue.Id, issue.ProjectId, userId, $"moved status from {oldStatus} to {dto.Status}");

            await _hubContext.Clients.Group($"project-{issue.ProjectId}")
                .SendAsync("IssueStatusUpdated", new { id = issue.Id, status = issue.Status });

            return Ok(new {issue.Id , issue.Status});
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteIssue(int id)
        {
            var userId = GetCurrentUser();

            var issue = await _context.Issues.FindAsync(id);

            if(issue == null )
            {
                return NotFound(new { messge = "Issue not Found" });
            }

            var membership = await _context.OrganizationMembers
                .FirstOrDefaultAsync(om => om.OrganizationId == issue.OrganizationId && om.UserId ==  userId);

            if (membership == null)
            {
                return Forbid();
            }

            if(membership.Role != "Admin" && membership.Role != "Manager" && issue.ReporterId != userId)
            {
                return StatusCode(403, new { message = "You don't have permission to delete this issue." });
            }

            _context.Issues.Remove(issue);
            await _context.SaveChangesAsync();

            await _hubContext.Clients.Group($"project-{issue.ProjectId}")
                .SendAsync("IssueDeleted", issue.Id);

            return NoContent(); 
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateIssue(int id, UpdateIssueDto dto)
        {

            if (!AllowedPriorities.Contains(dto.Priority))
                return BadRequest(new { message = "Invalid priority value." });

            if (!AllowedTypes.Contains(dto.Type))
                return BadRequest(new { message = "Invalid issue type." });

            var userId = GetCurrentUser();

            var issue = await _context.Issues
                .Include(i => i.Reporter)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (issue == null)
                return NotFound(new { message = "Issue not found." });

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == issue.OrganizationId && om.UserId == userId);

            if (!isMember)
                return Forbid();

            var oldPriority = issue.Priority;
            var oldAssigneeId = issue.AssigneeId;
            var oldTitle = issue.Title;

            issue.Title = dto.Title.Trim();
            issue.Description = dto.Description.Trim();
            issue.Priority = dto.Priority;
            issue.Type = dto.Type;
            issue.AssigneeId = dto.AssigneeId;

            await _context.SaveChangesAsync();

            var assignee = dto.AssigneeId.HasValue
                ? await _context.Users.FindAsync(dto.AssigneeId.Value)
                : null;

            var changes = new List<string>();
            if (oldPriority != issue.Priority) changes.Add($"changed priority from {oldPriority} to {issue.Priority}");
            if (oldTitle != issue.Title) changes.Add($"renamed title to \"{issue.Title}\"");
            if (oldAssigneeId != issue.AssigneeId) changes.Add(assignee != null ? $"assigned to {assignee.FullName}" : "unassigned the issue");

            var actionText = changes.Count > 0 ? string.Join(", ", changes) : "updated issue details";
            await LogActivityAsync(issue.Id, issue.ProjectId, userId, actionText);

            var response = new IssueResponseDto
            {
                Id = issue.Id,
                IssueKey = issue.IssueKey,
                Title = issue.Title,
                Description = issue.Description,
                Status = issue.Status,
                Priority = issue.Priority,
                Type = issue.Type,
                ProjectId = issue.ProjectId,
                ReporterName = issue.Reporter.FullName,
                AssigneeId = issue.AssigneeId,
                AssigneeName = assignee?.FullName,
                CreatedAt = issue.CreatedAt
            };

            await _hubContext.Clients.Group($"project-{issue.ProjectId}")
                .SendAsync("IssueUpdated", response);

            return Ok(response);
        }

        // GET: api/issues/5/comments
        [HttpGet("{id}/comments")]
        public async Task<IActionResult> GetComments(int id)
        {
            var userId = GetCurrentUser();

            var issue = await _context.Issues.FindAsync(id);
            if (issue == null)
                return NotFound(new { message = "Issue not found." });

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == issue.OrganizationId && om.UserId == userId);

            if (!isMember)
                return Forbid();

            var comments = await _context.IssueComments
                .Where(c => c.IssueId == id)
                .OrderBy(c => c.CreatedAt)
                .Select(c => new CommentResponseDto
                {
                    Id = c.Id,
                    IssueId = c.IssueId,
                    Content = c.Content,
                    AuthorName = c.Author.FullName,
                    CreatedAt = c.CreatedAt
                })
                .ToListAsync();

            return Ok(comments);
        }

        // POST: api/issues/5/comments
        [HttpPost("{id}/comments")]
        public async Task<IActionResult> AddComment(int id, CreateCommentDto dto)
        {
            var userId = GetCurrentUser();

            var issue = await _context.Issues.FindAsync(id);
            if (issue == null)
                return NotFound(new { message = "Issue not found." });

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == issue.OrganizationId && om.UserId == userId);

            if (!isMember)
                return Forbid();

            var comment = new IssueComment
            {
                IssueId = id,
                AuthorId = userId,
                Content = dto.Content.Trim()
            };

            _context.IssueComments.Add(comment);
            await _context.SaveChangesAsync();

            await LogActivityAsync(issue.Id, issue.ProjectId, userId, "added a comment");

            var author = await _context.Users.FindAsync(userId);

            var response = new CommentResponseDto
            {
                Id = comment.Id,
                IssueId = comment.IssueId,
                Content = comment.Content,
                AuthorName = author?.FullName ?? "Unknown",
                CreatedAt = comment.CreatedAt
            };

            await _hubContext.Clients.Group($"project-{issue.ProjectId}")
                .SendAsync("CommentAdded", response);

            return Ok(response);
        }

        [HttpGet("{id}/activity")]
        public async Task<IActionResult> GetActivity(int id)
        {
            var userId = GetCurrentUser();

            var isssue = await _context.Issues.FindAsync(id);
            if(isssue == null)
            {
                return NotFound(new { message = "Issue not found." });
            }

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == isssue.OrganizationId && om.UserId == userId);

            if (!isMember)
            {
                return Forbid();
            }

            var log = await _context.ActivityLogs
                .Where(a => a.IssueId == id)
                .OrderByDescending(a => a.CreatedAt)
                .Select(a => new ActivityLogResponseDto
                {
                    Id = a.Id,
                    IssueId = a.IssueId,
                    Action = a.Action,
                    UserName = a.User.FullName,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();

            return Ok(log);
        }

        private async Task LogActivityAsync(int issueId, int projectId, int userId, string action)
        {
            var log = new ActivityLog
            {
                IssueId = issueId,
                UserID = userId,
                Action = action
            };

            _context.ActivityLogs.Add(log);
            await _context.SaveChangesAsync();

            var user = await _context.Users.FindAsync(userId);

            var dto = new ActivityLogResponseDto
            {
                Id = log.Id,
                IssueId = log.IssueId,
                Action = log.Action,
                UserName = user?.FullName ?? "Unknown",
                CreatedAt = log.CreatedAt
            };

            await _hubContext.Clients.Group($"project-{projectId}")
                .SendAsync("ActivityAdded", dto);   
        }
    }
}
