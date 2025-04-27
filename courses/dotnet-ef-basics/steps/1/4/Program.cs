using var db = new LibraryContext();

db.Books.Add(new Book
{
    Title = "Dune",
    Author = "Frank Herbert",
});
db.SaveChanges();

Console.WriteLine($"Added: Dune by Frank Herbert");
Console.WriteLine($"Books in database: {db.Books.Count()}");