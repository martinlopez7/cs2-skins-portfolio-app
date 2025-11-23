namespace CS2Skins.Backend.Models.DTOs
{
    public class InventoryWithPriceDto
    {
        public int Id { get; set; }
        public string MarketHashName { get; set; }
        public string ImageUrl { get; set; }
        public string Price { get; set; } 
        public bool PriceFound { get; set; } 
        public decimal? PurchasePrice { get; set; }
    }
}