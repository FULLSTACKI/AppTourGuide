using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Infrastructure.Persistence.Models;

namespace TourGuideBackend.Infrastructure.Persistence
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options) { }

        // Infrastructure tables
        public DbSet<AuditBaseModel> AuditLogs => Set<AuditBaseModel>();
        public DbSet<SessionTokenModel> SessionTokens => Set<SessionTokenModel>();
        public DbSet<AccountModel> Accounts => Set<AccountModel>();
        // Domain tables
        public DbSet<Place> Places => Set<Place>();
        public DbSet<PlaceTranslation> PlaceTranslations => Set<PlaceTranslation>();
        public DbSet<Dish> Dishes => Set<Dish>();
        public DbSet<DishTranslation> DishTranslations => Set<DishTranslation>();
        public DbSet<DishRelation> DishRelations => Set<DishRelation>();
        public DbSet<Combo> Combos => Set<Combo>();
        public DbSet<ComboTranslation> ComboTranslations => Set<ComboTranslation>();
        public DbSet<ComboDish> ComboDishes => Set<ComboDish>();

        // Client / Billing tables
        public DbSet<Client> Clients => Set<Client>();
        public DbSet<Bill> Bills => Set<Bill>();
        public DbSet<BillItem> BillItems => Set<BillItem>();
        public DbSet<BillAudit> BillAudits => Set<BillAudit>();
        public DbSet<SpamRecord> SpamRecords => Set<SpamRecord>();

        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            var auditEntries = new List<AuditBaseModel>();

            foreach (var entry in ChangeTracker.Entries())
            {
                if (entry.Entity is AuditBaseModel || entry.State == EntityState.Detached || entry.State == EntityState.Unchanged)
                    continue;

                var auditEntry = new AuditBaseModel
                {
                    TableName = entry.Metadata.GetTableName() ?? entry.Entity.GetType().Name,
                    Action = entry.State.ToString().ToUpper(),
                    RecordId = entry.Properties.FirstOrDefault(c => c.Metadata.IsPrimaryKey())?.CurrentValue?.ToString() ?? ""
                };

                var oldValues = new Dictionary<string, object?>();
                var newValues = new Dictionary<string, object?>();

                foreach (var property in entry.Properties)
                {
                    string propertyName = property.Metadata.Name;

                    switch (entry.State)
                    {
                        case EntityState.Added:
                            newValues[propertyName] = property.CurrentValue;
                            break;
                        case EntityState.Deleted:
                            oldValues[propertyName] = property.OriginalValue;
                            break;
                        case EntityState.Modified:
                            if (property.IsModified)
                            {
                                oldValues[propertyName] = property.OriginalValue;
                                newValues[propertyName] = property.CurrentValue;
                            }
                            break;
                    }
                }

                auditEntry.OldVal = oldValues.Count == 0 ? null : JsonSerializer.Serialize(oldValues);
                auditEntry.NewVal = newValues.Count == 0 ? null : JsonSerializer.Serialize(newValues);

                auditEntries.Add(auditEntry);
            }

            if (auditEntries.Any())
            {
                AuditLogs.AddRange(auditEntries);
            }

            return await base.SaveChangesAsync(cancellationToken);
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Place -> PlaceTranslation (1:N)
            modelBuilder.Entity<Place>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Latitude).IsRequired();
                entity.Property(e => e.Longitude).IsRequired();
                entity.Property(e => e.CoverImageUrl).HasMaxLength(500);
                entity.Property(e => e.PriceRange).HasMaxLength(50);
                entity.Property(e => e.Status).HasDefaultValue(true);

                // Operational / Approval (merged from Shop)
                entity.Property(e => e.IsActive).HasDefaultValue(true);
                entity.Property(e => e.ApprovalStatus).HasConversion<int>().HasDefaultValue(ApprovalStatus.Pending);
                entity.Property(e => e.RejectionReason).HasMaxLength(1000);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("NOW()");

                entity.HasMany(e => e.Translations)
                    .WithOne(t => t.Place)
                    .HasForeignKey(t => t.PlaceId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(e => e.Dishes)
                    .WithOne(d => d.Place)
                    .HasForeignKey(d => d.PlaceId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(e => e.Combos)
                    .WithOne(c => c.Place)
                    .HasForeignKey(c => c.PlaceId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(e => e.SellerAccounts)
                    .WithOne(a => a.Place)
                    .HasForeignKey(a => a.PlaceId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            modelBuilder.Entity<PlaceTranslation>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.LanguageCode).HasMaxLength(10).IsRequired();
                entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
                entity.Property(e => e.Description).HasMaxLength(2000);
                entity.Property(e => e.AudioUrl).HasMaxLength(500);

                entity.HasIndex(e => new { e.PlaceId, e.LanguageCode }).IsUnique();
            });

            // Dish -> DishTranslation (1:N)
            modelBuilder.Entity<Dish>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.ImageUrl).HasMaxLength(500);
                entity.Property(e => e.BasePrice).HasPrecision(18, 2);
                entity.Property(e => e.DietaryTags).HasMaxLength(500);
                entity.Property(e => e.IsAvailable).HasDefaultValue(true);
                entity.Property(e => e.ApprovalStatus).HasConversion<int>().HasDefaultValue(ApprovalStatus.Pending);
                entity.Property(e => e.RejectionReason).HasMaxLength(1000);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("NOW()");

                entity.HasMany(e => e.Translations)
                    .WithOne(t => t.Dish)
                    .HasForeignKey(t => t.DishId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(e => e.ComboDishes)
                    .WithOne(cd => cd.Dish)
                    .HasForeignKey(cd => cd.DishId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasMany(e => e.DishRelations)
                    .WithOne(dr => dr.PrimaryDish)
                    .HasForeignKey(dr => dr.PrimaryDishId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<DishTranslation>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.LanguageCode).HasMaxLength(10).IsRequired();
                entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
                entity.Property(e => e.Description).HasMaxLength(2000);

                entity.HasIndex(e => new { e.DishId, e.LanguageCode }).IsUnique();
            });

            // DishRelation: self-referencing M:N (RESTRICT to avoid multiple cascade paths)
            modelBuilder.Entity<DishRelation>(entity =>
            {
                entity.HasKey(e => e.Id);

                entity.HasIndex(e => new { e.PrimaryDishId, e.RelatedDishId }).IsUnique();

                // PrimaryDish FK is configured via Dish.HasMany(DishRelations) above

                entity.HasOne(e => e.RelatedDish)
                    .WithMany()
                    .HasForeignKey(e => e.RelatedDishId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Combo -> ComboTranslation (1:N), Combo -> Place (N:1)
            modelBuilder.Entity<Combo>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.ImageUrl).HasMaxLength(500);
                entity.Property(e => e.BasePrice).HasPrecision(18, 2);

                // Place FK is configured via Place.HasMany(Combos) above

                entity.HasMany(e => e.Translations)
                    .WithOne(t => t.Combo)
                    .HasForeignKey(t => t.ComboId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(e => e.ComboDishes)
                    .WithOne(cd => cd.Combo)
                    .HasForeignKey(cd => cd.ComboId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<ComboTranslation>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.LanguageCode).HasMaxLength(10).IsRequired();
                entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
                entity.Property(e => e.Description).HasMaxLength(2000);

                entity.HasIndex(e => new { e.ComboId, e.LanguageCode }).IsUnique();
            });

            // ComboDish: junction M:N between Combo and Dish
            modelBuilder.Entity<ComboDish>(entity =>
            {
                entity.HasKey(e => e.Id);

                entity.HasIndex(e => new { e.ComboId, e.DishId }).IsUnique();

                // Dish FK is configured via Dish.HasMany(ComboDishes) above
            });

            // Account
            modelBuilder.Entity<AccountModel>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Username).HasMaxLength(100).IsRequired();
                entity.HasIndex(e => e.Username).IsUnique();
                // PlaceId FK is configured via Place.HasMany(SellerAccounts) above
            });

            // SessionToken -> Account (N:1)
            modelBuilder.Entity<SessionTokenModel>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Account)
                    .WithMany()
                    .HasForeignKey(e => e.AccountId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // ─── Client (multi-role: Client / Seller / Admin) ────────
            modelBuilder.Entity<Client>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Email).HasMaxLength(200).IsRequired();
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.PasswordHash).IsRequired();
                entity.Property(e => e.DisplayName).HasMaxLength(150);
                entity.Property(e => e.Phone).HasMaxLength(30);
                entity.Property(e => e.Role).HasConversion<int>();
                entity.Property(e => e.LoyaltyPoints).HasDefaultValue(0);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("NOW()");

                entity.HasMany(e => e.Bills)
                    .WithOne()
                    .HasForeignKey(b => b.ClientId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            // ─── Bill ────────────────────────────────────────────────
            modelBuilder.Entity<Bill>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.TableId).HasMaxLength(100).IsRequired();
                entity.Property(e => e.TotalAmount).HasPrecision(18, 2);
                entity.Property(e => e.CurrencyCode).HasMaxLength(10).HasDefaultValue("VND");
                entity.Property(e => e.Status).HasConversion<int>().HasDefaultValue(BillStatus.Pending);
                entity.Property(e => e.PaymentMethod).HasConversion<int>().HasDefaultValue(PaymentMethod.Cash);
                entity.Property(e => e.GuestName).HasMaxLength(150);
                entity.Property(e => e.IpAddress).HasMaxLength(50);
                entity.Property(e => e.DeviceFingerprint).HasMaxLength(200);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("NOW()");

                entity.HasMany(e => e.Items)
                    .WithOne(i => i.Bill)
                    .HasForeignKey(i => i.BillId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(e => e.Audits)
                    .WithOne(a => a.Bill)
                    .HasForeignKey(a => a.BillId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // ─── BillItem ────────────────────────────────────────────
            modelBuilder.Entity<BillItem>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.ItemName).HasMaxLength(300).IsRequired();
                entity.Property(e => e.UnitPrice).HasPrecision(18, 2);
                entity.Property(e => e.Quantity).HasDefaultValue(1);

                entity.HasOne(e => e.Dish)
                    .WithMany()
                    .HasForeignKey(e => e.DishId)
                    .OnDelete(DeleteBehavior.SetNull);

                entity.HasOne(e => e.Combo)
                    .WithMany()
                    .HasForeignKey(e => e.ComboId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            // ─── BillAudit ──────────────────────────────────────────
            modelBuilder.Entity<BillAudit>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.ActorName).HasMaxLength(150);
                entity.Property(e => e.FromStatus).HasConversion<int>();
                entity.Property(e => e.ToStatus).HasConversion<int>();
                entity.Property(e => e.Note).HasMaxLength(1000);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("NOW()");
            });

            // ─── SpamRecord ─────────────────────────────────────────
            modelBuilder.Entity<SpamRecord>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.IpAddress).HasMaxLength(50);
                entity.Property(e => e.DeviceFingerprint).HasMaxLength(200);
                entity.Property(e => e.TableId).HasMaxLength(100);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("NOW()");

                entity.HasIndex(e => new { e.PlaceId, e.CreatedAt });
            });
        }
    }
}