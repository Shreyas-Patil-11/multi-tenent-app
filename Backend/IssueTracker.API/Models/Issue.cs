namespace IssueTracker.API.Models
{
    //Id, IssueKey, Title, Description, Status, Priority, Type
    public class Issue
    {
        public int Id { get; set; }
        public string IssueKey {  get; set; }=string.Empty;

        public string Title {  get; set; } = string.Empty;
        public string Description {  get; set; } = string.Empty;
        public string Status {  get; set; } = "To Do";
        public string Priority {  get; set; } = "Medium";
        public string Type {  get; set; } = "Task";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;


        public int OrganizationId { get; set; }
        public Organization Organization { get; set; } = null!;

        public int ProjectId { get; set; }
        public Projects Project { get; set; } = null!;

        public int ReporterId { get; set; }
        public User Reporter { get; set; } = null!;

        public int? AssigneeId { get; set; }
        public User? Assignee { get; set; }

    }
}
