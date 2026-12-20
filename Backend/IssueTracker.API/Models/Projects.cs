namespace IssueTracker.API.Models
{
    public class Projects
    {
        public int Id {  get; set; }
        public string Name {  get; set; } = string.Empty;
        public string Key {  get; set; } = string.Empty;
        public string Description {  get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public int OrganizationId {  get; set; }
        public Organization Organization { get; set; } = null;
        public int NextIssueNumber { get; set; } = 1;
    }
}
