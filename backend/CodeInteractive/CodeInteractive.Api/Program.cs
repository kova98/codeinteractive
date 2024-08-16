using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSingleton<CompletionHandler>();
builder.Services.AddCors();

var app = builder.Build();
app.UseHttpsRedirection();
app.UseCors(p => p.AllowAnyHeader().AllowAnyMethod().AllowAnyOrigin());

app.MapPost("/completion", ([FromBody] CompletionRequest req, [FromServices] CompletionHandler h) => h.Handle(req)); 

app.Run();

public record CompletionRequest(string Code, int Position, string[] Assemblies);
public record CompletionResponse(string Suggestion, string Description);