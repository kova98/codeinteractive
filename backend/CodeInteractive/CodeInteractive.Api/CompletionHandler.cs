using System.Reflection;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.Completion;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.Host.Mef;
using Microsoft.CodeAnalysis.Text;

// https://www.strathweb.com/2018/12/using-roslyn-c-completion-service-programmatically/#toc_4
public class CompletionHandler
{
    private readonly List<PortableExecutableReference> _references;
    private readonly AdhocWorkspace _workspace;
    
    public CompletionHandler()
    {
        _references = AppDomain.CurrentDomain.GetAssemblies()
            .Where(asm => !asm.IsDynamic && !string.IsNullOrEmpty(asm.Location))
            .Select(asm => MetadataReference.CreateFromFile(asm.Location))
            .ToList();
        var host = MefHostServices.Create(MefHostServices.DefaultAssemblies);
        _workspace = new AdhocWorkspace(host);
    }
    
    public async Task<IEnumerable<CompletionResponse>> Handle(CompletionRequest req)
    {
        var compilationOptions = new CSharpCompilationOptions(
            OutputKind.DynamicallyLinkedLibrary,
            usings: new[] { "System" });
        
        var projectInfo = ProjectInfo.Create(
                ProjectId.CreateNewId(), 
                VersionStamp.Create(), 
                "MyProject", 
                "MyProject", 
                LanguageNames.CSharp)
            .WithMetadataReferences(_references)
            .WithCompilationOptions(compilationOptions);
        
        var project = _workspace.AddProject(projectInfo);
        var document = _workspace.AddDocument(project.Id, "MyFile.cs", SourceText.From(req.Code));
        var completionService = CompletionService.GetService(document);
        var results = await completionService.GetCompletionsAsync(document, req.Position);
        
        var filtered = results.ItemsList
            .Select(x => new CompletionResponse(x.DisplayText, x.InlineDescription));

        return filtered;
    }
    
    // Script compilation
    //
    // var compilationOptions = new CSharpCompilationOptions(
    //     OutputKind.DynamicallyLinkedLibrary,
    //     usings: new[] { "System" });
    //                
    // var scriptProjectInfo = ProjectInfo.Create(ProjectId.CreateNewId(), VersionStamp.Create(), "Script", "Script", LanguageNames.CSharp, isSubmission: true)
    //     .WithMetadataReferences(new[] 
    //     { 
    //         MetadataReference.CreateFromFile(typeof(object).Assembly.Location) 
    //     })
    //     .WithCompilationOptions(compilationOptions);
    //
    // var scriptProject = _workspace.AddProject(scriptProjectInfo);
    // var scriptDocumentInfo = DocumentInfo.Create(
    //     DocumentId.CreateNewId(scriptProject.Id), "Script",
    //     sourceCodeKind: SourceCodeKind.Script,
    //     loader: TextLoader.From(TextAndVersion.Create(SourceText.From(req.Code), VersionStamp.Create())));
    // var scriptDocument = _workspace.AddDocument(scriptDocumentInfo);
    //
    // var completionService = CompletionService.GetService(scriptDocument);
    // var results = await completionService.GetCompletionsAsync(scriptDocument, req.Position);

    
}