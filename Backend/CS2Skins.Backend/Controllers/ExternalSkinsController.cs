using CS2Skins.Backend.Services;
using Microsoft.AspNetCore.Mvc;

namespace CS2Skins.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ExternalSkinsController : ControllerBase
    {
        private readonly ISkinsService _skinsService;

        public ExternalSkinsController(ISkinsService skinsService)
        {
            _skinsService = skinsService;
        }

        // GET: api/skins
        [HttpGet]
        public async Task<IActionResult> GetCatalog()
        {
            var skins = await _skinsService.GetSkinsAsync();
            return Ok(skins);
        }
    }
}