namespace IssueTracker.API.Models
{
    public class OrganizationMember
    {
        public int Id { get; set; }
        public int OrganizationId {  get; set; }
        public Organization Organization { get; set; } = null;

        public int UserId { get; set; }
        public User User { get; set; } = null;

        public string Role { get; set; } = "Member";
        public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    }
}
