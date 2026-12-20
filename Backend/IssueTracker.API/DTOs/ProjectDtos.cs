using System.ComponentModel.DataAnnotations;

namespace IssueTracker.API.DTOs
{
    public class CreateProjectDto
    {
        [Required]
        public int OrganizationId {  get; set; }
        [Required, MinLength(2)]
        public string Name { get; set; } = string.Empty;
        [Required, MinLength(2), MaxLength(6)]
        public string Key { get; set; }= string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class ProjectResponseDto
    {
        public int Id { get; set; }
        public int OrganizationId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Key { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
