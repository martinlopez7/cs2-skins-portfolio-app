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

        // POST: api/inventory/add
        [HttpPost("add")]
        public async Task<IActionResult> AddSkin([FromBody] AddSkinDto model)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var newItem = new UserInventoryItem
            {
                UserId = userId,
                MarketHashName = model.MarketHashName,
                ImageUrl = model.ImageUrl,
                PurchasePrice = model.PurchasePrice
            };

            _context.UserInventoryItems.Add(newItem);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Skin añadida a tu inventario", item = newItem });
        }

        // DELETE: api/inventory/{id}   
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSkin(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            // Buscar la skin y asegurar que pertenece al usuario que intenta borrarla
            var item = await _context.UserInventoryItems
                                     .FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId);

            if (item == null) return NotFound("Skin no encontrada o no te pertenece");

            _context.UserInventoryItems.Remove(item);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Skin eliminada" });
        }
    }
}