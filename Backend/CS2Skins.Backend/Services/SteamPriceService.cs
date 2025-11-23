using CS2Skins.Backend.Models;
using CS2Skins.Backend.Models.DTOs;
using System.Text.Json;

namespace CS2Skins.Backend.Services
{
    public class SteamPriceService : ISteamPriceService
    {
        private readonly HttpClient _httpClient;
        private const string BaseUrl = "https://steamcommunity.com/market/priceoverview/";

        public SteamPriceService(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<List<InventoryWithPriceDto>> EnrichWithPricesAsync(List<UserInventoryItem> items)
        {

            // Por cada item en el inventario, creamos una "task" para buscar su precio.
            var tasks = items.Select(item => GetPriceForItemAsync(item));

            // Task.WhenAll lanza todas las peticiones a la vez y espera a que todas terminen.
            var results = await Task.WhenAll(tasks);

            return results.ToList();
        }

        private async Task<InventoryWithPriceDto> GetPriceForItemAsync(UserInventoryItem item)
        {

            var result = new InventoryWithPriceDto
            {
                Id = item.Id,
                MarketHashName = item.MarketHashName,
                ImageUrl = item.ImageUrl,
                Price = "N/A",
                PriceFound = false,
                PurchasePrice = item.PurchasePrice
            };

            try
            {

                var url = $"{BaseUrl}?appid=730&currency=3&market_hash_name={Uri.EscapeDataString(item.MarketHashName)}";

                var response = await _httpClient.GetAsync(url);

                if (response.IsSuccessStatusCode)
                {
                    var json = await response.Content.ReadAsStringAsync();
                    var priceData = JsonSerializer.Deserialize<SteamPriceResponse>(json);

                    if (priceData != null && priceData.Success)
                    {
                        result.Price = priceData.MedianPrice ?? priceData.LowestPrice ?? "N/A";
                        result.PriceFound = true;
                    }
                }
            }
            catch (Exception)
            {
            }

            return result;
        }
    }
}