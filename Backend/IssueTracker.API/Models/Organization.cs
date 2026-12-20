namespace IssueTracker.API.Models
{
    public class Organization
    {
        public int Id { get; set;  }
        public string Name { get; set; } = string.Empty;
        public string InviteCode { get; set; } = string.Empty;
        public DateTime CreatedAt = DateTime.UtcNow;

        public ICollection<OrganizationMember> Members { get; set; } = new List<OrganizationMember>();
    }
}
