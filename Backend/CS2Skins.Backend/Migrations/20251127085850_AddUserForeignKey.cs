using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CS2Skins.Backend.Migrations
{
    /// <inheritdoc />
    public partial class AddUserForeignKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                table: "UserInventoryItems",
                type: "nvarchar(450)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.CreateIndex(
                name: "IX_UserInventoryItems_UserId",
                table: "UserInventoryItems",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_UserInventoryItems_AspNetUsers_UserId",
                table: "UserInventoryItems",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_UserInventoryItems_AspNetUsers_UserId",
                table: "UserInventoryItems");

            migrationBuilder.DropIndex(
                name: "IX_UserInventoryItems_UserId",
                table: "UserInventoryItems");

            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                table: "UserInventoryItems",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)");
        }
    }
}
