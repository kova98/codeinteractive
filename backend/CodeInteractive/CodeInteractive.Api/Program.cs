using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSingleton<CompletionHandler>();
builder.Services.AddSingleton<RunHandler>();
builder.Services.AddCors();

var app = builder.Build();
app.UseHttpsRedirection();
app.UseCors(p => p.AllowAnyHeader().AllowAnyMethod().AllowAnyOrigin());

app.MapPost("/completion", ([FromBody] CompletionRequest req, [FromServices] CompletionHandler h) => h.Handle(req)); 
app.MapPost("/run", ([FromBody] RunRequest req, [FromServices] RunHandler h) => h.Handle(req));

app.Run();

public record RunRequest(string Code);
public record RunResponse(string Output, string Error);

public record CompletionRequest(string Code, int Position, string[] Assemblies);
public record CompletionResponse(string Suggestion, string Description);