using System.Text.Json.Serialization;

namespace CS2Skins.Backend.Models.DTOs
{
    public class SkinExternalDto
    {
        [JsonPropertyName("id")]
        public string Id { get; set; }

        [JsonPropertyName("name")]
        public string Name { get; set; }

        [JsonPropertyName("image")]
        public string Image { get; set; }

        [JsonPropertyName("wears")]
        public List<WearDto> Wears { get; set; }
    }

    public class WearDto
    {
        [JsonPropertyName("id")]
        public string Id { get; set; }

        [JsonPropertyName("name")]
        public string Name { get; set; } 
    }
}