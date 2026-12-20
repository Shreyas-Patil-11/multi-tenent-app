namespace IssueTracker.API.Models
{
    public class ActivityLog
    {
        public int Id { get; set; }
        public string Action { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public int IssueId {  get; set; }
        public Issue Issue { get; set; }= null;

        public int UserID { get; set; }
        public User User { get; set; } = null;
    }
}
