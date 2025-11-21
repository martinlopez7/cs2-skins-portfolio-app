using CS2Skins.Backend.Models.DTOs;

namespace CS2Skins.Backend.Services
{
    public interface ISkinsService
    {
        Task<List<SkinExternalDto>> GetSkinsAsync();
    }
}