if (args.Length == 0)
{
    Console.WriteLine("Please provide an expression");
    return;
}

var input = args[0];
var parts = input.Split(' ');
var left = int.Parse(parts[0]);
var right = int.Parse(parts[2]);
var operation = parts[1];

var result = operation switch
{
    "+" => left + right,
    "-" => left - right,
};

Console.WriteLine(result);
