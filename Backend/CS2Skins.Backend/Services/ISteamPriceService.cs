using CS2Skins.Backend.Models;
using CS2Skins.Backend.Models.DTOs;

namespace CS2Skins.Backend.Services
{
    public interface ISteamPriceService
    {
        Task<List<InventoryWithPriceDto>> EnrichWithPricesAsync(List<UserInventoryItem> items);
    }
}