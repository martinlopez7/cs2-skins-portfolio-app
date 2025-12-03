using CS2Skins.Backend.Data;
using CS2Skins.Backend.Models;
using CS2Skins.Backend.Models.DTOs;
using CS2Skins.Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CS2Skins.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UserSkinsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UserSkinsController(AppDbContext context)
        {
            _context = context;
        }

        // POST: api/UserSkins/add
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

        // DELETE: api/UserSkins/{id}   
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSkin(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var item = await _context.UserInventoryItems
                                     .FirstOrDefaultAsync(x => x.Id == id);

            if (item == null) return NotFound("Skin no encontrada o no te pertenece");

            _context.UserInventoryItems.Remove(item);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Skin eliminada" });
        }
    }
}
