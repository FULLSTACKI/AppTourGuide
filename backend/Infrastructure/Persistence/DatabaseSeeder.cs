using Microsoft.EntityFrameworkCore;
using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Infrastructure.Persistence.Models;

namespace TourGuideBackend.Infrastructure.Persistence
{
    public static class DatabaseSeeder
    {
        // ─── Deterministic GUIDs ─────────────────────────────────
        // Using fixed GUIDs ensures the seed is idempotent across restarts.

        // Seller Accounts
        private static readonly Guid SellerOcVinhKhanhId = Guid.Parse("f1000000-0000-0000-0000-000000000001");
        // Place
        private static readonly Guid PlaceId     = Guid.Parse("a1000000-0000-0000-0000-000000000001");

        // Dishes
        private static readonly Guid DishAId     = Guid.Parse("b1000000-0000-0000-0000-000000000001");
        private static readonly Guid DishBId     = Guid.Parse("b1000000-0000-0000-0000-000000000002");
        private static readonly Guid DishCId     = Guid.Parse("b1000000-0000-0000-0000-000000000003");

        // Translations
        private static readonly Guid PlaceTrId   = Guid.Parse("c1000000-0000-0000-0000-000000000001");
        private static readonly Guid DishATrId   = Guid.Parse("c2000000-0000-0000-0000-000000000001");
        private static readonly Guid DishBTrId   = Guid.Parse("c2000000-0000-0000-0000-000000000002");
        private static readonly Guid DishCTrId   = Guid.Parse("c2000000-0000-0000-0000-000000000003");

        // Cross-sell
        private static readonly Guid RelationId  = Guid.Parse("d1000000-0000-0000-0000-000000000001");

        // Combo
        private static readonly Guid ComboId     = Guid.Parse("e1000000-0000-0000-0000-000000000001");
        private static readonly Guid ComboTrId   = Guid.Parse("e2000000-0000-0000-0000-000000000001");
        private static readonly Guid ComboDishAId = Guid.Parse("e3000000-0000-0000-0000-000000000001");
        private static readonly Guid ComboDishBId = Guid.Parse("e3000000-0000-0000-0000-000000000002");
        private static readonly Guid ComboDishCId = Guid.Parse("e3000000-0000-0000-0000-000000000003");

        // ═══════════════════════════════════════════════════════════
        // Place 2 — Phở Bò Gia Truyền (3-language seed)
        // ═══════════════════════════════════════════════════════════

        // Place
        private static readonly Guid Place2Id        = Guid.Parse("a2000000-0000-0000-0000-000000000001");

        // Place translations (vi / en / ko)
        private static readonly Guid Place2TrViId    = Guid.Parse("c1000000-0000-0000-0000-000000000011");
        private static readonly Guid Place2TrEnId    = Guid.Parse("c1000000-0000-0000-0000-000000000012");
        private static readonly Guid Place2TrKoId    = Guid.Parse("c1000000-0000-0000-0000-000000000013");

        // Dishes
        private static readonly Guid Dish2AId        = Guid.Parse("b2000000-0000-0000-0000-000000000001"); // Main: Phở Bò Tái Nạm
        private static readonly Guid Dish2BId        = Guid.Parse("b2000000-0000-0000-0000-000000000002"); // Side: Nem Rán Giòn
        private static readonly Guid Dish2CId        = Guid.Parse("b2000000-0000-0000-0000-000000000003"); // Drink: Trà Đá Chanh

        // Dish translations (3 dishes × 3 languages = 9 GUIDs)
        private static readonly Guid Dish2ATrViId    = Guid.Parse("c3000000-0000-0000-0000-000000000001");
        private static readonly Guid Dish2ATrEnId    = Guid.Parse("c3000000-0000-0000-0000-000000000002");
        private static readonly Guid Dish2ATrKoId    = Guid.Parse("c3000000-0000-0000-0000-000000000003");
        private static readonly Guid Dish2BTrViId    = Guid.Parse("c3000000-0000-0000-0000-000000000004");
        private static readonly Guid Dish2BTrEnId    = Guid.Parse("c3000000-0000-0000-0000-000000000005");
        private static readonly Guid Dish2BTrKoId    = Guid.Parse("c3000000-0000-0000-0000-000000000006");
        private static readonly Guid Dish2CTrViId    = Guid.Parse("c3000000-0000-0000-0000-000000000007");
        private static readonly Guid Dish2CTrEnId    = Guid.Parse("c3000000-0000-0000-0000-000000000008");
        private static readonly Guid Dish2CTrKoId    = Guid.Parse("c3000000-0000-0000-0000-000000000009");

        // Cross-sell
        private static readonly Guid Relation2Id     = Guid.Parse("d2000000-0000-0000-0000-000000000001");

        // Combo
        private static readonly Guid Combo2Id        = Guid.Parse("e1000000-0000-0000-0000-000000000011");
        private static readonly Guid Combo2TrViId    = Guid.Parse("e2000000-0000-0000-0000-000000000011");
        private static readonly Guid Combo2TrEnId    = Guid.Parse("e2000000-0000-0000-0000-000000000012");
        private static readonly Guid Combo2TrKoId    = Guid.Parse("e2000000-0000-0000-0000-000000000013");
        private static readonly Guid Combo2DishAId   = Guid.Parse("e3000000-0000-0000-0000-000000000011");
        private static readonly Guid Combo2DishBId   = Guid.Parse("e3000000-0000-0000-0000-000000000012");
        private static readonly Guid Combo2DishCId   = Guid.Parse("e3000000-0000-0000-0000-000000000013");

        // ─────────────────────────────────────────────────────────

        public static async Task SeedAsync(AppDbContext context)
        {
            await SeedAdminAsync(context);
            await SeedPlacesAsync(context);
            await SeedSellersAsync(context);
        }

        private static async Task SeedSellersAsync(AppDbContext context)
        {
            // Kiểm tra nếu seller đã tồn tại thì bỏ qua
            if (await context.Accounts.AnyAsync(a => a.Username == "seller_vinhkhanh"))
                return;

            // Giả sử Account.Create trả về PasswordHash và các logic liên quan
            var authInfo = Account.Create("seller_vinhkhanh", "seller123", "Seller");

            context.Accounts.Add(new AccountModel
            {
                Id = SellerOcVinhKhanhId,
                Username = "seller_vinhkhanh",
                Password = authInfo.PasswordHash,
                Role = "Seller",
                PlaceId = PlaceId,
            });

            await context.SaveChangesAsync();
        }

        private static async Task SeedAdminAsync(AppDbContext context)
        {
            if (await context.Accounts.AnyAsync(a => a.Username == "admin"))
                return;

            var passwordHash = Account.Create("admin", "admin123", "Admin").PasswordHash;

            context.Accounts.Add(new AccountModel
            {
                Id = Guid.NewGuid(),
                Username = "admin",
                Password = passwordHash,
                Role = "Admin",
            });

            await context.SaveChangesAsync();
        }

        private static async Task SeedPlacesAsync(AppDbContext context)
        {
            if (await context.Places.AnyAsync())
                return;

            // ───────────────────────────────────────────────
            // Place — Ốc Đêm Vĩnh Khánh
            // ───────────────────────────────────────────────
            var place = new Place
            {
                Id = PlaceId,
                Latitude = 10.7613,
                Longitude = 106.7043,
                CoverImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/OcVinhKhanhPlace_kwqlhm.png",
                PriceRange = "10,000 – 165,000 VND",
                Status = true,
                Translations = new List<PlaceTranslation>
                {
                    new()
                    {
                        Id = PlaceTrId,
                        PlaceId = PlaceId,
                        LanguageCode = "vi",
                        Name = "Ốc Đêm Vĩnh Khánh",
                        Description = "Quán ốc hải sản bình dân ngon nhất khu vực.",
                        AudioUrl = "",
                    },
                },
            };

            // ───────────────────────────────────────────────
            // Dish A — Ốc hương xào bơ tỏi (recommended)
            // ───────────────────────────────────────────────
            var dishA = new Dish
            {
                Id = DishAId,
                PlaceId = PlaceId,
                ImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/OcSoHuong_qnxqst.png",
                BasePrice = 150_000m,
                IsRecommended = true,
                DietaryTags = "seafood,garlic,dairy,gluten-free",
                Translations = new List<DishTranslation>
                {
                    new()
                    {
                        Id = DishATrId,
                        DishId = DishAId,
                        LanguageCode = "vi",
                        Name = "Ốc hương xào bơ tỏi",
                        Description = "Ốc hương tươi sống xào với bơ Pháp và tỏi phi thơm lừng.",
                    },
                },
            };

            // ───────────────────────────────────────────────
            // Dish B — Bánh mì đặc ruột
            // ───────────────────────────────────────────────
            var dishB = new Dish
            {
                Id = DishBId,
                PlaceId = PlaceId,
                ImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/OcSoHuong_qnxqst.png",
                BasePrice = 10_000m,
                IsRecommended = false,
                DietaryTags = "vegetarian,wheat",
                Translations = new List<DishTranslation>
                {
                    new()
                    {
                        Id = DishBTrId,
                        DishId = DishBId,
                        LanguageCode = "vi",
                        Name = "Bánh mì đặc ruột",
                        Description = "Bánh mì nóng giòn.",
                    },
                },
            };

            // ───────────────────────────────────────────────
            // Dish C — Bia Tiger Bạc
            // ───────────────────────────────────────────────
            var dishC = new Dish
            {
                Id = DishCId,
                PlaceId = PlaceId,
                ImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/OcSoHuong_qnxqst.png",
                BasePrice = 25_000m,
                IsRecommended = false,
                DietaryTags = "alcohol,cold",
                Translations = new List<DishTranslation>
                {
                    new()
                    {
                        Id = DishCTrId,
                        DishId = DishCId,
                        LanguageCode = "vi",
                        Name = "Bia Tiger Bạc",
                        Description = "cuc cot  ướp lạnh sảng khoái.",
                    },
                },
            };

            place.Dishes = new List<Dish> { dishA, dishB, dishC };

            // ───────────────────────────────────────────────
            // Cross-sell: Dish A ↔ Dish B ("Perfect Match")
            // ───────────────────────────────────────────────
            var relation = new DishRelation
            {
                Id = RelationId,
                PrimaryDishId = DishAId,
                RelatedDishId = DishBId,
            };

            // ───────────────────────────────────────────────
            // Combo — Combo Đêm Sài Gòn
            // ───────────────────────────────────────────────
            var combo = new Combo
            {
                Id = ComboId,
                PlaceId = PlaceId,
                ImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/OcSoHuong_qnxqst.png",
                BasePrice = 165_000m,
                Translations = new List<ComboTranslation>
                {
                    new()
                    {
                        Id = ComboTrId,
                        ComboId = ComboId,
                        LanguageCode = "vi",
                        Name = "Combo Đêm Sài Gòn",
                        Description = "1 Phần Ốc hương bơ tỏi + 1 Bánh mì + 1 Bia Tiger. Tiết kiệm 20k!",
                    },
                },
                ComboDishes = new List<ComboDish>
                {
                    new() { Id = ComboDishAId, ComboId = ComboId, DishId = DishAId },
                    new() { Id = ComboDishBId, ComboId = ComboId, DishId = DishBId },
                    new() { Id = ComboDishCId, ComboId = ComboId, DishId = DishCId },
                },
            };

            // ───────────────────────────────────────────────
            // Persist everything in a single transaction
            // ───────────────────────────────────────────────
            context.Places.Add(place);       // cascades Dishes + Translations
            context.DishRelations.Add(relation);
            context.Combos.Add(combo);       // cascades ComboTranslations + ComboDishes

            // ═══════════════════════════════════════════════════════════════
            //  PLACE 2 — Phở Bò Gia Truyền (Traditional Beef Pho)
            //  Full 3-language seed: vi / en / ko
            // ═══════════════════════════════════════════════════════════════

            // ───────────────────────────────────────────────
            // Place 2 — Phở Bò Gia Truyền
            // ───────────────────────────────────────────────
            var place2 = new Place
            {
                Id = Place2Id,
                Latitude = 10.7756,
                Longitude = 106.7004,
                CoverImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/PhoBo_place_cover.png",
                PriceRange = "45,000 – 200,000 VND",
                Status = true,
                Translations = new List<PlaceTranslation>
                {
                    new()
                    {
                        Id = Place2TrViId,
                        PlaceId = Place2Id,
                        LanguageCode = "vi",
                        Name = "Phở Bò Gia Truyền",
                        Description = "Quán phở gia truyền hơn 30 năm với nước dùng hầm xương 12 tiếng, nổi tiếng khắp Sài Gòn.",
                        AudioUrl = "",
                    },
                    new()
                    {
                        Id = Place2TrEnId,
                        PlaceId = Place2Id,
                        LanguageCode = "en",
                        Name = "Heritage Beef Pho",
                        Description = "A legendary 30-year-old pho restaurant famous for its rich 12-hour bone broth, beloved by locals and tourists alike.",
                        AudioUrl = "",
                    },
                    new()
                    {
                        Id = Place2TrKoId,
                        PlaceId = Place2Id,
                        LanguageCode = "ko",
                        Name = "전통 소고기 쌀국수",
                        Description = "12시간 사골 육수로 유명한 30년 전통 쌀국수 맛집. 현지인과 관광객 모두에게 사랑받는 곳입니다.",
                        AudioUrl = "",
                    },
                },
            };

            // ───────────────────────────────────────────────
            // Dish 2A — Phở Bò Tái Nạm (Main — Recommended)
            // ───────────────────────────────────────────────
            var dish2A = new Dish
            {
                Id = Dish2AId,
                PlaceId = Place2Id,
                ImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/PhoBoTaiNam_dish.png",
                BasePrice = 75_000m,
                IsRecommended = true,
                DietaryTags = "beef,gluten-free,dairy-free",
                ApprovalStatus = Domain.Enums.ApprovalStatus.Approved,
                Translations = new List<DishTranslation>
                {
                    new()
                    {
                        Id = Dish2ATrViId,
                        DishId = Dish2AId,
                        LanguageCode = "vi",
                        Name = "Phở Bò Tái Nạm",
                        Description = "Phở truyền thống với thịt bò tái mềm và nạm gầu béo ngậy, nước dùng trong veo thơm lừng quế, hồi, thảo quả.",
                    },
                    new()
                    {
                        Id = Dish2ATrEnId,
                        DishId = Dish2AId,
                        LanguageCode = "en",
                        Name = "Rare & Brisket Beef Pho",
                        Description = "Classic Vietnamese pho with tender rare beef slices and melt-in-your-mouth brisket in a fragrant broth of star anise, cinnamon, and cardamom.",
                    },
                    new()
                    {
                        Id = Dish2ATrKoId,
                        DishId = Dish2AId,
                        LanguageCode = "ko",
                        Name = "소고기 쌀국수 (생고기 & 양지)",
                        Description = "부드러운 생고기와 양지가 올라간 베트남 전통 쌀국수. 팔각, 계피, 카다몬 향이 깊은 맑은 육수가 일품입니다.",
                    },
                },
            };

            // ───────────────────────────────────────────────
            // Dish 2B — Nem Rán Giòn (Side)
            // ───────────────────────────────────────────────
            var dish2B = new Dish
            {
                Id = Dish2BId,
                PlaceId = Place2Id,
                ImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/NemRan_dish.png",
                BasePrice = 45_000m,
                IsRecommended = false,
                DietaryTags = "pork,shrimp,wheat,fried",
                ApprovalStatus = Domain.Enums.ApprovalStatus.Approved,
                Translations = new List<DishTranslation>
                {
                    new()
                    {
                        Id = Dish2BTrViId,
                        DishId = Dish2BId,
                        LanguageCode = "vi",
                        Name = "Nem Rán Giòn",
                        Description = "Nem rán vàng giòn nhân thịt heo và tôm tươi, cuốn cùng rau sống chấm nước mắm chua ngọt.",
                    },
                    new()
                    {
                        Id = Dish2BTrEnId,
                        DishId = Dish2BId,
                        LanguageCode = "en",
                        Name = "Crispy Spring Rolls",
                        Description = "Golden fried spring rolls stuffed with seasoned pork and shrimp, served with fresh herbs and sweet-and-sour fish sauce.",
                    },
                    new()
                    {
                        Id = Dish2BTrKoId,
                        DishId = Dish2BId,
                        LanguageCode = "ko",
                        Name = "바삭한 스프링롤 (넴란)",
                        Description = "돼지고기와 새우로 속을 채운 바삭한 튀김 스프링롤. 신선한 채소와 새콤달콤한 느억맘 소스와 함께 즐겨보세요.",
                    },
                },
            };

            // ───────────────────────────────────────────────
            // Dish 2C — Trà Đá Chanh (Drink)
            // ───────────────────────────────────────────────
            var dish2C = new Dish
            {
                Id = Dish2CId,
                PlaceId = Place2Id,
                ImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/TraDaChanh_dish.png",
                BasePrice = 15_000m,
                IsRecommended = false,
                DietaryTags = "cold,vegan,caffeine-free",
                ApprovalStatus = Domain.Enums.ApprovalStatus.Approved,
                Translations = new List<DishTranslation>
                {
                    new()
                    {
                        Id = Dish2CTrViId,
                        DishId = Dish2CId,
                        LanguageCode = "vi",
                        Name = "Trà Đá Chanh",
                        Description = "Trà đá pha chanh tươi mát lạnh — thức uống giải khát kinh điển của Sài Gòn.",
                    },
                    new()
                    {
                        Id = Dish2CTrEnId,
                        DishId = Dish2CId,
                        LanguageCode = "en",
                        Name = "Iced Lemon Tea",
                        Description = "Refreshing iced tea with fresh-squeezed lemon — the quintessential Saigon street drink.",
                    },
                    new()
                    {
                        Id = Dish2CTrKoId,
                        DishId = Dish2CId,
                        LanguageCode = "ko",
                        Name = "아이스 레몬 홍차",
                        Description = "생레몬을 짜서 만든 시원한 아이스티. 사이공의 대표적인 길거리 음료입니다.",
                    },
                },
            };

            place2.Dishes = new List<Dish> { dish2A, dish2B, dish2C };

            // ───────────────────────────────────────────────
            // Cross-sell: Phở Bò Tái Nạm ↔ Nem Rán Giòn
            // ───────────────────────────────────────────────
            var relation2 = new DishRelation
            {
                Id = Relation2Id,
                PrimaryDishId = Dish2AId,
                RelatedDishId = Dish2BId,
            };

            // ───────────────────────────────────────────────
            // Combo 2 — Combo Phở Hà Nội Trọn Bộ
            // Bundles: Phở + Nem + Trà Đá = 135k → 120k (save 15k)
            // ───────────────────────────────────────────────
            var combo2 = new Combo
            {
                Id = Combo2Id,
                PlaceId = Place2Id,
                ImageUrl = "https://res.cloudinary.com/dqf6plynd/image/upload/v1775294523/ComboPho_dish.png",
                BasePrice = 120_000m,
                Translations = new List<ComboTranslation>
                {
                    new()
                    {
                        Id = Combo2TrViId,
                        ComboId = Combo2Id,
                        LanguageCode = "vi",
                        Name = "Combo Phở Hà Nội Trọn Bộ",
                        Description = "1 Phở Bò Tái Nạm + 1 Nem Rán Giòn + 1 Trà Đá Chanh. Tiết kiệm 15,000₫!",
                    },
                    new()
                    {
                        Id = Combo2TrEnId,
                        ComboId = Combo2Id,
                        LanguageCode = "en",
                        Name = "Hanoi Pho Full Combo",
                        Description = "1 Rare & Brisket Pho + 1 Crispy Spring Rolls + 1 Iced Lemon Tea. Save 15,000₫!",
                    },
                    new()
                    {
                        Id = Combo2TrKoId,
                        ComboId = Combo2Id,
                        LanguageCode = "ko",
                        Name = "하노이 쌀국수 풀 콤보",
                        Description = "소고기 쌀국수 1 + 바삭한 스프링롤 1 + 아이스 레몬 홍차 1. 15,000₫ 할인!",
                    },
                },
                ComboDishes = new List<ComboDish>
                {
                    new() { Id = Combo2DishAId, ComboId = Combo2Id, DishId = Dish2AId },
                    new() { Id = Combo2DishBId, ComboId = Combo2Id, DishId = Dish2BId },
                    new() { Id = Combo2DishCId, ComboId = Combo2Id, DishId = Dish2CId },
                },
            };

            // ───────────────────────────────────────────────
            // Persist Place 2
            // ───────────────────────────────────────────────
            context.Places.Add(place2);
            context.DishRelations.Add(relation2);
            context.Combos.Add(combo2);

            await context.SaveChangesAsync();
        }
    }
}
