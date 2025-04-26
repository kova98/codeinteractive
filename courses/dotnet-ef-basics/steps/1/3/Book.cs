namespace EfBasics;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public bool IsAvailable { get; set; } = true;
    public int PublicationYear { get; set; }
    public string Genre { get; set; } = string.Empty;
    public int PageCount { get; set; }
}