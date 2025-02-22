if (args.Length == 0)
{
    Console.WriteLine("Available commands:");
    Console.WriteLine("  add <description>");
    Console.WriteLine("  list");
    Console.WriteLine("  remove <id>");
    return;
}

var command = args[0];

var todos = LoadTasks();

if (command == "add" && args.Length > 1)
{
    string description = args[1];
    int id = todos.Count > 0 ? todos.Max(t => t.Id) + 1 : 1;
    todos.Add(new Todo { Id = id, Description = description });
    SaveTasks(todos);
    Console.WriteLine($"Added task: {description}");
}

if (command == "list")
{
    if (todos.Count == 0)
    {
        Console.WriteLine("No tasks");
        return;
    }

    foreach (var todo in todos)
    {
        Console.WriteLine($"{todo.Id}. {todo.Description}");
    }
}

if (command == "remove")
{
    if (args.Length < 2)
    {
        Console.WriteLine("Task ID required");
        return;
    }

    if (!int.TryParse(args[1], out var id))
    {
        Console.WriteLine($"Invalid ID: {args[1]}");
        return;
    }

    var todo = todos.FirstOrDefault(t => t.Id == id);
    if (todo == null)
    {
        Console.WriteLine("Task not found");
        return;
    }

    todos.Remove(todo);
    SaveTasks(todos);
    Console.WriteLine($"Task removed: {todo.Description}");
}

Console.WriteLine($"Unknown command: {command}");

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
        if (parts.Length == 2)
        {
            todos.Add(new Todo
            {
                Id = int.Parse(parts[0]),
                Description = parts[1]
            });
        }
    }
    return todos;
}

class Todo
{
    public int Id { get; set; }
    public string Description { get; set; } = "";
}