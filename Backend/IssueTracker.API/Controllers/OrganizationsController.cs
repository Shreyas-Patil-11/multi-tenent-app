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
    public class OrganizationsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrganizationsController(AppDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUser()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }


        [HttpGet]
        public async Task<IActionResult> GetMyOrganisation()
        {
            var userId = GetCurrentUser();

            var orgs = await _context.OrganizationMembers
                .Where(x => x.UserId == userId)
                .Select(x => new OrganisationResponseDto
                {
                    Id = x.Organization.Id,
                    Name = x.Organization.Name,
                    InviteCode = x.Organization.InviteCode,
                    Role = x.Role
                })
                .ToListAsync();

            return Ok(orgs);
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrganisation(CreateOrganisationDto dto)
        {
            var userId = GetCurrentUser();

            var org = new Organization
            {
                Name = dto.Name.Trim(),
                InviteCode = Guid.NewGuid().ToString("N")[..8].ToUpper()
            };

            _context.Organizations.Add(org);
            await _context.SaveChangesAsync();

            var membership = new OrganizationMember
            {
                OrganizationId = org.Id,
                UserId = userId,
                Role = "Admin"
            };

            _context.OrganizationMembers.Add(membership);
            await _context.SaveChangesAsync();

            return Ok(new OrganisationResponseDto
            {
                Id = org.Id,
                Name = org.Name,
                InviteCode = org.InviteCode,
                Role = "Admin"
            });
        }

        [HttpPost("join")]
        public async Task<IActionResult> JoinOrganisation(JoinOrganisationDto dto)
        {
            var userId = GetCurrentUser();

            var code = dto.InviteCode.Trim().ToUpper();

            var org = await _context.Organizations.FirstOrDefaultAsync(o => o.InviteCode == code);

            if (org == null)
            {
                return NotFound(new { message = "Invalid invite code" });
            }

            var alreadyMember = await _context.OrganizationMembers
                .AnyAsync(o => o.UserId == userId && o.OrganizationId == org.Id);

            if (alreadyMember)
            {
                return BadRequest(new { message = "You are already a member of this organization." });
            }

            _context.OrganizationMembers.Add(new OrganizationMember
            {
                OrganizationId = org.Id,
                UserId = userId,
                Role = "Member"
            });

            await _context.SaveChangesAsync();

            return Ok(new OrganisationResponseDto
            {
                Id = org.Id,
                Name = org.Name,
                InviteCode = org.InviteCode,
                Role = "Member"
            }); 
        }

        [HttpGet("{id}/members")]
        public async Task<IActionResult> GetOrganisationMembers(int id)
        {
            var userId = GetCurrentUser();

            var isMember = await _context.OrganizationMembers
                .AnyAsync(om => om.OrganizationId == id && om.UserId == userId);

            if (!isMember)
                return Forbid();

            var members = await _context.OrganizationMembers
                .Where(om => om.OrganizationId == id)
                .Select(om => new
                {
                    userId = om.UserId,
                    fullName = om.User.FullName,
                    email = om.User.Email,
                    role = om.Role
                })
                .ToListAsync();

            return Ok(members);
        }

        public class UpdateMemberRoleDto
        {
            public string Role {  get; set; } = string.Empty;
        }

        // api/organizations/1/members/2/role
        [HttpPatch("{orgId}/members/{targetUserId}/role")]
        public async Task<IActionResult> UpdateMemberDto ( int orgId, int targetUserId, UpdateMemberRoleDto dto)
        {
            var allowedRoles = new[] { "Admin", "Manager", "Member" };

            if (!allowedRoles.Contains(dto.Role))
                return BadRequest(new { message = "Invalid role. Use Admin, Manager, or Member." });

            var currentUserId = GetCurrentUser();

            var currentMember = await _context.OrganizationMembers
                .FirstOrDefaultAsync(om => om.OrganizationId == orgId && om.UserId == currentUserId);

            if (currentMember == null || currentMember.Role != "Admin")
                return Forbid();

            var targetMember = await _context.OrganizationMembers
                .FirstOrDefaultAsync(om => om.OrganizationId == orgId && om.UserId == targetUserId);

            if (targetMember == null)
                return NotFound(new { message = "Member not found." });

            if (targetMember.Role == "Admin" && dto.Role != "Admin")
            {
                var adminCount = await _context.OrganizationMembers
                    .CountAsync(om => om.OrganizationId == orgId && om.Role == "Admin");
                if (adminCount <= 1)
                    return BadRequest(new { message = "Cannot demote the last Admin in the workspace." });
            }

            targetMember.Role = dto.Role;
            await _context.SaveChangesAsync();

            return Ok(new { targetMember.UserId, targetMember.Role });
        }

        [HttpDelete("{orgId}/members/{targetUserId}")]
        public async Task<IActionResult> RemoveMember(int orgId, int targetUserId)
        {
            var currentUserId = GetCurrentUser();
            var currentMember = await _context.OrganizationMembers
                .FirstOrDefaultAsync(om => om.OrganizationId == orgId && om.UserId == currentUserId);

            if (currentMember == null || currentMember.Role != "Admin")
                return Forbid();

            var targetMember = await _context.OrganizationMembers
        .FirstOrDefaultAsync(om => om.OrganizationId == orgId && om.UserId == targetUserId);

            if (targetMember == null)
                return NotFound(new { message = "Member not found." });

            if (targetMember.Role == "Admin")
            {
                var adminCount = await _context.OrganizationMembers
                    .CountAsync(om => om.OrganizationId == orgId && om.Role == "Admin");
                if (adminCount <= 1)
                    return BadRequest(new { message = "Cannot remove the last Admin from the workspace." });
            }

            _context.OrganizationMembers.Remove(targetMember);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        
    }
}
