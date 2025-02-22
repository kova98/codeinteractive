if (args.Length == 0)
{
    Console.WriteLine("Available commands:");
    Console.WriteLine("  add <description>");
    Console.WriteLine("  list");
    Console.WriteLine("  remove <id>");
    return;
}

var command = args[0];

var todos = new List<Todo>();

if (command == "add")
{
    if (args.Length < 2)
    {
        Console.WriteLine("Task description required");
        return;
    }

    var description = args[1];
    var todo = new Todo
    {
        Id = todos.Count + 1,
        Description = description
    };

    todos.Add(todo);
    Console.WriteLine($"Added task: {description}");
    return;
}

if (command == "list")
{
    if (todos.Count == 0)
    {
        Console.WriteLine("No tasks.");
        return;
    }

    // Implement the list command here.
    // Before doing that, make sure you are saving and loading the tasks.

    return;
}

static void SaveTasks(List<Todo> todos)
{
    var lines = todos.Select(t => $"{t.Id}:{t.Description}");
    File.WriteAllLines("todos.txt", lines);
}

static List<Todo> LoadTasks()
{
    if (!File.Exists("todos.txt"))
    {
        return new List<Todo>();
    }

    var todos = new List<Todo>();
    foreach (var line in File.ReadAllLines("todos.txt"))
    {
        var parts = line.Split(':');
        var todo = new Todo { Id = int.Parse(parts[0]), Description = parts[1] };
        todos.Add(todo);
    }
    return todos;
}

class Todo
{
    public int Id { get; set; }
    public string Description { get; set; } = "";
}