using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using TourGuideBackend.Infrastructure.Persistence;
using TourGuideBackend.Domain.Repositories;
using TourGuideBackend.Infrastructure.Persistence.Repositories;
using TourGuideBackend.Infrastructure.ExternalServices;
using TourGuideBackend.Application.Services;
using TourGuideBackend.Middleware;
using TourGuideBackend.Domain.Services;

var builder = WebApplication.CreateBuilder(args);

// Configure services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient();
builder.Services.AddMemoryCache();

// JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key is not configured");
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
    };
});

// Auth filter (for [ServiceFilter(typeof(RequireAuthFilter))])
builder.Services.AddScoped<RequireAuthFilter>();

// DbContext
builder.Services.AddDbContext<AppDbContext>(options =>
{
    var dbUrl = builder.Configuration.GetConnectionString("DefaultConnection")
        ?? "Host=localhost;Database=tourguide;Username=postgres;Password=postgres";
    options.UseNpgsql(dbUrl);
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173",
            // TODO: Add production frontend URL here when deployed
            "http://localhost:5174")
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials();
        });
});

// Infrastructure repositories
builder.Services.AddScoped<IAuditRepository, AuditRepository>();
builder.Services.AddScoped<IAccountRepository, AccountRepository>();
builder.Services.AddScoped<ISessionTokenRepository, SessionTokenRepository>();
builder.Services.AddScoped<IPlaceCommandRepository, PlaceCommandRepository>();
builder.Services.AddScoped<IPlaceQueryRepository, PlaceQueryRepository>();
builder.Services.AddScoped<IDishCommandRepository, DishCommandRepository>();
builder.Services.AddScoped<IDishQueryRepository, DishQueryRepository>();
builder.Services.AddScoped<ITranslateService, TranslateService>();
builder.Services.AddScoped<IStorageService, StorageService>();
builder.Services.AddScoped<ICurrencyExchangeService, CurrencyExchangeService>();
builder.Services.AddScoped<IComboQueryRepository, ComboQueryRepository>();

// Client / Bill / Payment repositories
builder.Services.AddScoped<IClientRepository, ClientRepository>();
builder.Services.AddScoped<IBillRepository, BillRepository>();
builder.Services.AddScoped<IBillAuditRepository, BillAuditRepository>();
builder.Services.AddScoped<ISpamRecordRepository, SpamRecordRepository>();

// Domain services (infrastructure implementations)
builder.Services.AddScoped<IAuthTokenService, JwtAuthTokenService>();
builder.Services.AddScoped<IPaymentService, MockVietQRPaymentService>();
builder.Services.AddScoped<IRateLimitService, RateLimitService>();
builder.Services.AddScoped<INotificationService, MockNotificationService>();

// Application services
builder.Services.AddScoped<AccountService>();
builder.Services.AddScoped<PlaceCommandService>();
builder.Services.AddScoped<PlaceQueryService>();
builder.Services.AddScoped<DishCommandService>();
builder.Services.AddScoped<DishQueryService>();
builder.Services.AddScoped<ComboQueryService>();

// Client / Bill / Payment application services
builder.Services.AddScoped<ClientAuthService>();
builder.Services.AddScoped<BillCommandService>();
builder.Services.AddScoped<BillQueryService>();
builder.Services.AddScoped<PaymentService>();

// Admin approval service
builder.Services.AddScoped<AdminApprovalService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

using (var scope = app.Services.CreateScope())
{
    try
    {
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        dbContext.Database.Migrate();
        Console.WriteLine("Database migrated successfully.");

        await DatabaseSeeder.SeedAsync(dbContext);
        Console.WriteLine("Database seeded successfully.");
    }
    catch (Exception ex)
    {
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while migrating or seeding the database.");
    }
}

app.UseCors("AllowReact");

app.UseHttpsRedirection();

// Custom session-token authentication middleware (for admin/teacher sessions)
app.UseMiddleware<TokenAuthMiddleware>();

// JWT Authentication (for client mobile app)
app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();