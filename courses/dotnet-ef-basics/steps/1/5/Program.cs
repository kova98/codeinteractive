using EfBasics;

using var db = new LibraryContext();

// Example: Find all available books
var availableBooks = db.Books.Where(b => b.IsAvailable).ToList();
Console.WriteLine("Available books:");
foreach (var book in availableBooks)
{
    Console.WriteLine($"- {book.Title}");
}

// Example: Mark the first available book as unavailable
var firstAvailable = availableBooks.FirstOrDefault();
if (firstAvailable != null)
{
    firstAvailable.IsAvailable = false;
    db.SaveChanges();
    Console.WriteLine($"Marked {firstAvailable.Title} as unavailable.");
}

// Print updated status
Console.WriteLine("Library status:");
foreach (var book in db.Books)
{
    var status = book.IsAvailable ? "Available" : "Unavailable";
    Console.WriteLine($"- {book.Title} ({status})");
} 