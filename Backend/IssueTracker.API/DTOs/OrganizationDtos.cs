using System.ComponentModel.DataAnnotations;

namespace IssueTracker.API.DTOs
{
    public class CreateOrganisationDto
    {
        [Required, MinLength(2)]
        public string Name {  get; set; } = string.Empty;
    }

    public class JoinOrganisationDto
    {
        [Required]
        public string InviteCode { get; set; } = string.Empty;
    }

    public class OrganisationResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string InviteCode { get; set; } = string.Empty;
        public string Role {  get; set; } = string.Empty;
    }
}
