using CS2Skins.Backend.Data;
using CS2Skins.Backend.Models;
using CS2Skins.Backend.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using CS2Skins.Backend.Services;

namespace CS2Skins.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class InventoryController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ISteamPriceService _steamPriceService;

        public InventoryController(AppDbContext context, ISteamPriceService steamPriceService)
        {
            _context = context;
            _steamPriceService = steamPriceService;
        }
        
        // GET: api/inventory
        [HttpGet]
        public async Task<IActionResult> GetMyInventory()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var itemsDb = await _context.UserInventoryItems
                                      .Where(x => x.UserId == userId)
                                      .ToListAsync();

            if (!itemsDb.Any())
            {
                return Ok(new List<InventoryWithPriceDto>());
            }

            var itemsWithPrice = await _steamPriceService.EnrichWithPricesAsync(itemsDb);

            return Ok(itemsWithPrice);
        }

        
    }
}