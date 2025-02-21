using System;
using System.Collections.Generic;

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

    foreach (var todo in todos)
    {
        Console.WriteLine($"{todo.Id}. {todo.Description}");
    }

    return;
}

if (command == "remove")
{
    if (args.Length < 2)
    {
        Console.WriteLine("Task ID required");
        return;
    }

    if (!int.TryParse(args[1], out int id))
    {
        Console.WriteLine("Invalid task ID");
        return;
    }

    var todo = todos.FirstOrDefault(t => t.Id == id);
    if (todo == null)
    {
        Console.WriteLine("Task not found");
        return;
    }

    todos.Remove(todo);
    Console.WriteLine($"Task removed: {todo.Description}");
    return;
}

public class Todo
{
    public int Id { get; set; }
    public string Description { get; set; }
}