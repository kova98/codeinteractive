if (args.Length == 0)
{
    Console.WriteLine("Please provide an expression");
    return;
}

var input = args[0];
var parts = input.Split(' ');
var left = int.Parse(parts[0]);
var operation = parts[1];
var right = int.Parse(parts[2]);

var result = operation switch
{
    "+" => left + right,
    "-" => left - right,
    "*" => left * right,
    "/" => left / right,
    _ => throw new ArgumentException($"Unknown operation: {operation}")
};

Console.WriteLine(result);