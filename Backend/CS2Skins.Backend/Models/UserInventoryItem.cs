using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CS2Skins.Backend.Models
{
    public class UserInventoryItem
    {
        [Key]
        public int Id { get; set; }

        public string UserId { get; set; }

        [Required]
        public string MarketHashName { get; set; } 

        public string? ImageUrl { get; set; } 
    }
}