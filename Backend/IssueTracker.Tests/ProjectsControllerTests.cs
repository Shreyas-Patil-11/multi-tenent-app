using System.Security.Claims;
using IssueTracker.API.Controllers;
using IssueTracker.API.Data;
using IssueTracker.API.DTOs;
using IssueTracker.API.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IssueTracker.Tests;

public class ProjectsControllerTests
{
    private AppDbContext CreateInMemoryDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private ProjectsController CreateControllerWithUser(AppDbContext context, int userId)
    {
        var controller = new ProjectsController(context);

        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString())
        };
        var identity = new ClaimsIdentity(claims, "TestAuth");
        var user = new ClaimsPrincipal(identity);

        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext { User = user }
        };

        return controller;
    }

    [Fact]
    public async Task GetProjects_NonMember_ReturnsForbid()
    {
        // Arrange
        using var context = CreateInMemoryDb();
        var org = new Organization { Id = 1, Name = "Acme Corp", InviteCode = "ACME1234" };
        context.Organizations.Add(org);
        await context.SaveChangesAsync();

        // User 99 is NOT a member of Org 1
        var controller = CreateControllerWithUser(context, userId: 99);

        // Act
        var result = await controller.GetProjects(organizationId: 1);

        // Assert
        Assert.IsType<ForbidResult>(result);
    }

    [Fact]
    public async Task CreateProject_AsMember_Returns403Forbidden()
    {
        // Arrange
        using var context = CreateInMemoryDb();
        context.Organizations.Add(new Organization { Id = 1, Name = "Acme Corp", InviteCode = "ACME1234" });
        context.OrganizationMembers.Add(new OrganizationMember
        {
            OrganizationId = 1,
            UserId = 2,
            Role = "Member"
        });
        await context.SaveChangesAsync();

        var controller = CreateControllerWithUser(context, userId: 2);
        var dto = new CreateProjectDto
        {
            OrganizationId = 1,
            Name = "Mobile App",
            Key = "MOB",
            Description = "iOS and Android"
        };

        // Act
        var result = await controller.CreateProject(dto);

        // Assert
        var objectResult = Assert.IsType<ObjectResult>(result);
        Assert.Equal(403, objectResult.StatusCode);
    }

    [Fact]
    public async Task CreateProject_AsAdmin_ReturnsOkAndSavesToDb()
    {
        // Arrange
        using var context = CreateInMemoryDb();
        context.Organizations.Add(new Organization { Id = 1, Name = "Acme Corp", InviteCode = "ACME1234" });
        context.OrganizationMembers.Add(new OrganizationMember
        {
            OrganizationId = 1,
            UserId = 1,
            Role = "Admin"
        });
        await context.SaveChangesAsync();

        var controller = CreateControllerWithUser(context, userId: 1);
        var dto = new CreateProjectDto
        {
            OrganizationId = 1,
            Name = "Backend API",
            Key = "web",
            Description = "Core .NET API"
        };

        // Act
        var result = await controller.CreateProject(dto);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        var created = Assert.IsType<ProjectResponseDto>(okResult.Value);
        Assert.Equal("WEB", created.Key); // Verifies uppercase normalization
        Assert.Equal(1, await context.Projects.CountAsync());
    }

    [Fact]
    public async Task CreateProject_DuplicateKeyInSameOrg_ReturnsBadRequest()
    {
        // Arrange
        using var context = CreateInMemoryDb();
        context.Organizations.Add(new Organization { Id = 1, Name = "Acme Corp", InviteCode = "ACME1234" });
        context.OrganizationMembers.Add(new OrganizationMember
        {
            OrganizationId = 1,
            UserId = 1,
            Role = "Admin"
        });
        context.Projects.Add(new Projects
        {
            OrganizationId = 1,
            Name = "Existing Project",
            Key = "WEB"
        });
        await context.SaveChangesAsync();

        var controller = CreateControllerWithUser(context, userId: 1);
        var dto = new CreateProjectDto
        {
            OrganizationId = 1,
            Name = "Another Project",
            Key = "web"
        };

        // Act
        var result = await controller.CreateProject(dto);

        // Assert
        Assert.IsType<BadRequestObjectResult>(result);
    }
}