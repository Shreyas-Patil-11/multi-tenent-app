using IssueTracker.API.Models;
using Microsoft.EntityFrameworkCore;

namespace IssueTracker.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions options) : base(options)
        {
        }

        public DbSet<User>  Users=> Set<User>();
        public DbSet<Organization> Organizations => Set<Organization>();
        public DbSet<OrganizationMember> OrganizationMembers => Set<OrganizationMember>();
        public DbSet<Projects> Projects => Set<Projects>();
        public DbSet<Issue> Issues => Set<Issue>();

        public DbSet<IssueComment> IssueComments => Set<IssueComment>();

        public DbSet<ActivityLog> ActivityLogs => Set<ActivityLog>(); 

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<Organization>()
                .HasIndex(u => u.InviteCode)
                .IsUnique();

            modelBuilder.Entity<OrganizationMember>()
                .HasIndex(om => new { om.OrganizationId, om.UserId })
                .IsUnique();

            modelBuilder.Entity<Projects>()
                .HasIndex(p => new { p.OrganizationId, p.Key })
                .IsUnique();

            modelBuilder.Entity<Issue>()
                .HasOne(i => i.Organization)
                .WithMany()
                .HasForeignKey(i => i.OrganizationId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Issue>()
                .HasOne(i => i.Reporter)
                .WithMany()
                .HasForeignKey(i => i.ReporterId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Issue>()
                .HasOne(i => i.Assignee)
                .WithMany()
                .HasForeignKey(i => i.AssigneeId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<IssueComment>()
                .HasOne(i => i.Author)
                .WithMany()
                .HasForeignKey(c => c.AuthorId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<ActivityLog>()
                .HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserID)
                .OnDelete(DeleteBehavior.NoAction);
        }
    }
}
