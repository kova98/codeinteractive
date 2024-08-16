using System.Reflection;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

public class RunHandler
{
    public object Handle(RunRequest req)
    {
        var syntaxTree = CSharpSyntaxTree.ParseText(req.Code ?? "");

        var references = AppDomain.CurrentDomain.GetAssemblies()
            .Where(asm => !asm.IsDynamic && !string.IsNullOrEmpty(asm.Location))
            .Select(asm => MetadataReference.CreateFromFile(asm.Location))
            .Cast<MetadataReference>()
            .ToList();

        var compilation = CSharpCompilation.Create("InMemoryAssembly")
            .WithOptions(new CSharpCompilationOptions(OutputKind.ConsoleApplication))
            .AddReferences(references)
            .AddSyntaxTrees(syntaxTree);

        using var ms = new MemoryStream();
        var result = compilation.Emit(ms);

        if (!result.Success)
        {
            var failures = result.Diagnostics.Where(diagnostic =>
                diagnostic.IsWarningAsError ||
                diagnostic.Severity == DiagnosticSeverity.Error);

            return string.Join(Environment.NewLine, failures.Select(diagnostic => $"{diagnostic.Id}: {diagnostic.GetMessage()}"));
        }

        ms.Seek(0, SeekOrigin.Begin);

        var assembly = Assembly.Load(ms.ToArray());

        var entryPoint = assembly.EntryPoint;
        if (entryPoint == null)
        {
            return "No entry point found.";
        }

        using var sw = new StringWriter();
        Console.SetOut(sw);

        var parameters = entryPoint.GetParameters().Length == 0 ? null : new object[] { new string[] { } };
        entryPoint.Invoke(null, parameters);

        return sw.ToString();
    }
}