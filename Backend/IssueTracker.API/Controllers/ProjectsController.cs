using System.Security.Claims;
using IssueTracker.API.Data;
using IssueTracker.API.DTOs;
using IssueTracker.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IssueTracker.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ProjectsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProjectsController(AppDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
        }


        [HttpGet]
        public async Task<IActionResult> GetProjects(
                [FromQuery] int organizationId
            )
        {
            var userId = GetCurrentUserId();

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == organizationId && om.UserId == userId);

            if (!isMember)
            {
                return Forbid();
            }

            var projects = await _context.Projects
                .Where(p => p.OrganizationId == organizationId)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new ProjectResponseDto
                {
                    Id = p.Id,
                    OrganizationId = p.OrganizationId,
                    Name = p.Name,
                    Key = p.Key,
                    Description = p.Description,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            return Ok(projects);
        }

        [HttpPost]
        public async Task<IActionResult> CreateProject(CreateProjectDto dto)
        {
            var userId = GetCurrentUserId();
            
            var member = await _context.OrganizationMembers
                .FirstOrDefaultAsync(om => om.OrganizationId == dto.OrganizationId && om.UserId == userId);

            if(member == null)
            {
                return Forbid();
            }

            if(member.Role != "Admin" && member.Role != "Manager")
            {
                return StatusCode(403, new { message = "Only Admins and Managers can create projects" });
            }

            var key =dto.Key.Trim().ToUpper();

            var keyExists = await _context.Projects
                .AnyAsync(p => p.OrganizationId == dto.OrganizationId && p.Key == key);

            if (keyExists)
            {
                return BadRequest(new { message = $"Project key '{key}' already exists in this workspace." });
            }

            var project = new Projects
            {
                OrganizationId = dto.OrganizationId,
                Name = dto.Name.Trim(),
                Key =key,
                Description = dto.Description.Trim()
            };

            _context.Projects.Add(project);
            await _context.SaveChangesAsync();

            return Ok(new ProjectResponseDto
            {
                Id = project.Id,
                OrganizationId = project.OrganizationId,
                Name = project.Name,
                Key = project.Key,
                Description = project.Description,
                CreatedAt = project.CreatedAt
            });
        }
    }
}
