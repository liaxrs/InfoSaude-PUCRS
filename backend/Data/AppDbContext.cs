using InfoSaude.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace InfoSaude.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<ClinicalInfo> ClinicalInfos => Set<ClinicalInfo>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<User>().HasIndex(u => u.Email).IsUnique();
        b.Entity<User>()
            .HasOne(u => u.Clinical).WithOne(c => c.User)
            .HasForeignKey<ClinicalInfo>(c => c.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        b.Entity<ClinicalInfo>().HasIndex(c => c.TokenPublico).IsUnique();
    }
}
