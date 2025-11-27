using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.AspNetCore.Identity;

namespace CS2Skins.Backend.Models
{
    public class UserInventoryItem
    {
        [Key]
        public int Id { get; set; }

        public string UserId { get; set; }

        [ForeignKey("UserId")]
        public virtual IdentityUser User { get; set; }

        [Required]
        public string MarketHashName { get; set; } 

        public string? ImageUrl { get; set; } 

        [Column(TypeName = "decimal(18,2)")]
        public decimal? PurchasePrice { get; set; }
    }
}