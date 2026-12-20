using System.ComponentModel.DataAnnotations;

namespace IssueTracker.API.DTOs
{
    public class CreateIssueDtos
    {
        [Required]
        public int ProjectId {  get; set; }

        [Required]
        [MinLength(2)]
        public string Title { get; set; }= string.Empty;

        public string Description { get; set; } = string.Empty;

        public string Priority {  get; set; } = "Medium";
        public string Type { get; set; } = "Task";
        public int? AssigneeId {  get; set; }
    }

    public class UpdateIssueStatusDto
    {
        [Required]
        public string Status { get; set; } = string.Empty;
    }

    public class IssueResponseDto
    {
        public int Id { get; set; }
        public string IssueKey { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public int ProjectId { get; set; }
        public string ReporterName { get; set; } = string.Empty;
        public string? AssigneeName { get; set; }
        public int? AssigneeId { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class UpdateIssueDto
    {
        [Required, MinLength(2)]
        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = "Medium";
        public string Type { get; set; } = "Task";
        public int? AssigneeId { get; set; }
    }

    public class CreateCommentDto
    {
        [Required, MinLength(1)]
        public string Content { get; set; } = string.Empty;
    }

    public class CommentResponseDto
    {
        public int Id { get; set; }
        public int IssueId { get; set; }
        public string Content { get; set; } = string.Empty;
        public string AuthorName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }


    public class ActivityLogResponseDto
    {
        public int Id { get; set; }
        public int IssueId { get; set; }
        public string Action {  get; set; } = string.Empty;
        public string UserName {  get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
