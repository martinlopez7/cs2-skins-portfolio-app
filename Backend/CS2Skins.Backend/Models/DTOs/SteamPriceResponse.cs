using System.Text.Json.Serialization;

namespace CS2Skins.Backend.Models.DTOs
{
    public class SteamPriceResponse
    {
        [JsonPropertyName("success")]
        public bool Success { get; set; }

        [JsonPropertyName("lowest_price")]
        public string LowestPrice { get; set; }

        [JsonPropertyName("median_price")]
        public string MedianPrice { get; set; }
    }
}