using CS2Skins.Backend.Models.DTOs;
using System.Text.Json;

namespace CS2Skins.Backend.Services
{
    public class SkinsService : ISkinsService
    {
        private readonly HttpClient _httpClient;

        private const string GitHubUrl = "https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json";

        public SkinsService(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<List<SkinExternalDto>> GetSkinsAsync()
        {

            var response = await _httpClient.GetAsync(GitHubUrl);

            if (!response.IsSuccessStatusCode)
            {

                return new List<SkinExternalDto>();
            }

            var jsonString = await response.Content.ReadAsStringAsync();

            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            var skins = JsonSerializer.Deserialize<List<SkinExternalDto>>(jsonString, options);

            return skins?
                .Where(s => !string.IsNullOrEmpty(s.Image) && !string.IsNullOrEmpty(s.Name))
                .Take(100)
                .ToList() ?? new List<SkinExternalDto>();
        }
    }
}