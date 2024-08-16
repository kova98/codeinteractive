var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();

var app = builder.Build();
app.UseHttpsRedirection();

app.MapGet("/", () =>
{
    return Results.Text("Hello, world!");
});

app.Run();
