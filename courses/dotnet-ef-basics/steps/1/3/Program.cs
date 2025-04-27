using var db = new LibraryContext();

// Create a new book in memory
var book = new Book
{
    Title = "The Hobbit",
    Author = "J.R.R. Tolkien",
};

// Tell the context we want to add this book
db.Books.Add(book);

// Save all pending changes to the database
db.SaveChanges();

// Get all books from the database
var books = db.Books.ToList();
foreach (var b in books)
{
    Console.WriteLine($"- {b.Title} by {b.Author}");
}