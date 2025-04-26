using Microsoft.EntityFrameworkCore;

namespace EfBasics;

public class LibraryContext : DbContext
{
    public DbSet<Book> Books { get; set; } = null!;

    protected override void OnConfiguring(DbContextOptionsBuilder options)
    {
        options.UseSqlite("Data Source=library.db");
    }
} 