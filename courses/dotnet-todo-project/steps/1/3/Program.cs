if (args.Length == 0)
{
    Console.WriteLine("Available commands:");
    Console.WriteLine("  add <description>");
    Console.WriteLine("  list");
    Console.WriteLine("  remove <id>");
    return;
}

var command = args[0];

if (command == "add")
{
    // Implement the add command
}

Console.WriteLine($"Command entered: {command}");

public class Todo
{
    public int Id { get; set; }
    public string Description { get; set; }
}