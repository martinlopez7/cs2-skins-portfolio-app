using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CS2Skins.Backend.Models
{
    public class UserInventoryItem
    {
        [Key]
        public int Id { get; set; } // Identificador único de este registro

        // Relación con el Usuario (Foreign Key)
        // Esto es crucial: enlaza la skin con el usuario que la creó
        public string UserId { get; set; }

        // Datos de la Skin
        [Required]
        public string MarketHashName { get; set; } // El nombre EXACTO (ej: "AK-47 | Redline (Field-Tested)")

        public string? ImageUrl { get; set; } // Guardamos la foto para mostrarla rápido
    }
}