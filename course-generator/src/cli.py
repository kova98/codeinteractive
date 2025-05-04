import click
import os
import yaml
from dotenv import load_dotenv
from src.agents.course_structure_generator import CourseStructureGenerator
from src.agents.chapter_content_generator import ChapterContentGenerator
from src.agents.content_splitter import ContentSplitter
from src.agents.code_generator import CodeGenerator

# Load environment variables from .env file
load_dotenv()
print("Loading environment variables...")

@click.group()
def cli():
    """Tutorial Generator CLI"""
    pass

@click.command()
@click.argument('topic')
def generate_outline(topic: str):
    """Generate a course outline for the given topic"""
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        print("OPENAI_API_KEY environment variable not set")
        raise click.ClickException("OPENAI_API_KEY environment variable not set")
    
    click.echo(f"Generating outline for topic: {topic}")
    
    # Always save to out/course_outline.yaml
    output_dir = 'out'
    output_file = os.path.join(output_dir, 'course_outline.yaml')
    
    # Create output directory if it doesn't exist
    os.makedirs(output_dir, exist_ok=True)
    
    prompt_path = os.path.join(os.path.dirname(__file__), '..', 'prompts', 'course_structure.txt')
    print(f"Looking for prompt file at: {prompt_path}")
    generator = CourseStructureGenerator(api_key, prompt_path)
    print("Calling generate_outline...")  # Debug
    try:
        yaml_content = generator.generate_outline(topic, output_dir)
        print("generate_outline returned:", repr(yaml_content))  # Debug
        
        # Check if we got valid content
        if yaml_content is None:
            raise click.ClickException("Failed to generate outline. See error above for details.")
            
        # Save to file
        with open(output_file, 'w') as f:
            f.write(yaml_content)
        
        # Parse the YAML content to extract slug
        course_structure = yaml.safe_load(yaml_content)
        slug = course_structure.get('slug')
        
        if not slug and 'title' in course_structure:
            slug = course_structure['title'].lower().replace(' ', '-').replace('.', '').replace('/', '-')
            print(f"No slug found in course structure, using derived slug: {slug}")
            
            # Add the slug to the YAML content
            course_structure['slug'] = slug
            
            # Update the course_outline.yaml file with the slug
            with open(output_file, 'w') as f:
                yaml.dump(course_structure, f, default_flow_style=False)
                
            # Update yaml_content with the updated structure
            yaml_content = yaml.dump(course_structure, default_flow_style=False)
        
        if not slug:
            raise click.ClickException("No slug or title found in course structure.")
            
        # Create course-specific directory and metadata.yaml
        course_dir = os.path.join(output_dir, slug)
        os.makedirs(course_dir, exist_ok=True)
        
        # Save a copy of the course outline in the course directory
        course_outline_in_slug = os.path.join(course_dir, 'course_outline.yaml')
        with open(course_outline_in_slug, 'w') as f:
            f.write(yaml_content)
        
        # Create metadata.yaml with basic information
        metadata = {
            'repo': f"https://github.com/kova98/course-{slug}",
            'title': course_structure.get('title', ''),
            'chapters': [
                {'value': i+1, 'label': chapter['title']} 
                for i, chapter in enumerate(course_structure.get('chapters', []))
            ],
            'steps': []
        }
        
        # Add steps to metadata
        for chapter_idx, chapter in enumerate(course_structure.get('chapters', []), 1):
            for step_idx, step in enumerate(chapter.get('steps', []), 1):
                metadata['steps'].append({
                    'id': f"{chapter_idx}.{step_idx}",
                    'chapter': chapter_idx,
                    'part': step_idx,
                    'label': step['title'],
                    'canRun': True,
                    'openFile': None,
                    'checks': []
                })
        
        # Save metadata.yaml
        metadata_file = os.path.join(course_dir, 'metadata.yaml')
        with open(metadata_file, 'w') as f:
            yaml.dump(metadata, f, default_flow_style=False)
            
        click.echo(f"Outline saved to {output_file}")
        click.echo(f"Outline copy saved to {course_outline_in_slug}")
        click.echo(f"Metadata saved to {metadata_file}")
        click.echo(f"Course directory created at {course_dir}")
        
    except Exception as e:
        print("Error during outline generation:", e)
        raise

@cli.command()
@click.argument('chapter_num', type=int)
def generate_chapter(chapter_num: int):
    """Generate content for a specific chapter"""
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        print("OPENAI_API_KEY environment variable not set")
        raise click.ClickException("OPENAI_API_KEY environment variable not set")
    
    click.echo(f"Generating content for chapter {chapter_num}")
    
    # Always read from out/course_outline.yaml
    output_dir = 'out'
    main_course_structure_file = os.path.join(output_dir, 'course_outline.yaml')
    
    # Check if course structure exists
    if not os.path.exists(main_course_structure_file):
        raise click.ClickException(f"Course structure file not found at {main_course_structure_file}. Generate an outline first.")
    
    # Load the course structure to get the slug
    with open(main_course_structure_file, 'r') as f:
        course_structure = yaml.safe_load(f)
    
    # Get the slug, or create one from the title if it doesn't exist
    slug = course_structure.get('slug')
    if not slug and 'title' in course_structure:
        slug = course_structure['title'].lower().replace(' ', '-').replace('.', '').replace('/', '-')
        print(f"No slug found in course structure, using derived slug: {slug}")
    
    if not slug:
        raise click.ClickException("No slug or title found in course structure.")
    
    # Create course-specific directory
    course_dir = os.path.join(output_dir, slug)
    os.makedirs(course_dir, exist_ok=True)
    
    # Use course_outline.yaml from the course directory if it exists
    course_structure_file = os.path.join(course_dir, 'course_outline.yaml')
    if not os.path.exists(course_structure_file):
        # If it doesn't exist, copy the main one to the course directory
        import shutil
        shutil.copy2(main_course_structure_file, course_structure_file)
        print(f"Copied course outline to {course_structure_file}")
    
    # Set output file path using the slug directory
    output_file = os.path.join(course_dir, f"chapter_content_{chapter_num}.md")
    
    # Create output directory if it doesn't exist
    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    
    content_prompt_path = os.path.join(os.path.dirname(__file__), '..', 'prompts', 'chapter_content.txt')
    print(f"Looking for content prompt file at: {content_prompt_path}")
    
    generator = ChapterContentGenerator(api_key, content_prompt_path)
    print("Calling generate_chapter_content...")  # Debug
    try:
        # Use the course structure from the slug directory
        chapter_content = generator.generate_chapter_content(chapter_num, course_structure_file, output_dir)
        print("generate_chapter_content returned content of length:", len(chapter_content) if chapter_content else 0)
        
        # Check if we got valid content
        if chapter_content is None:
            raise click.ClickException("Failed to generate chapter content. See error above for details.")
            
        # Save to file
        with open(output_file, 'w') as f:
            f.write(chapter_content)
        
        click.echo(f"Chapter {chapter_num} content saved to {output_file}")
    except Exception as e:
        print("Error during chapter content generation:", e)
        raise

@cli.command()
@click.argument('chapter_num', type=int)
def split_chapter(chapter_num: int):
    """Split chapter content into individual step files for each section (## heading)"""
    click.echo(f"Splitting content for chapter {chapter_num} into individual files for each section")
    
    # Always read from out/course_outline.yaml
    output_dir = 'out'
    main_course_structure_file = os.path.join(output_dir, 'course_outline.yaml')
    
    # Check if required files exist
    if not os.path.exists(main_course_structure_file):
        raise click.ClickException(f"Course structure file not found at {main_course_structure_file}. Generate an outline first.")
    
    # Load the course structure to get the slug
    with open(main_course_structure_file, 'r') as f:
        course_structure = yaml.safe_load(f)
    
    # Get the slug, or create one from the title if it doesn't exist
    slug = course_structure.get('slug')
    if not slug and 'title' in course_structure:
        slug = course_structure['title'].lower().replace(' ', '-').replace('.', '').replace('/', '-')
        print(f"No slug found in course structure, using derived slug: {slug}")
    
    if not slug:
        raise click.ClickException("No slug or title found in course structure.")
    
    # Create course-specific directory
    course_dir = os.path.join(output_dir, slug)
    chapter_content_file = os.path.join(course_dir, f"chapter_content_{chapter_num}.md")
    
    # Use course_outline.yaml from the course directory
    course_structure_file = os.path.join(course_dir, 'course_outline.yaml')
    if not os.path.exists(course_structure_file):
        # If it doesn't exist, copy the main one to the course directory
        import shutil
        shutil.copy2(main_course_structure_file, course_structure_file)
        print(f"Copied course outline to {course_structure_file}")
    
    if not os.path.exists(chapter_content_file):
        raise click.ClickException(f"Chapter content file not found at {chapter_content_file}. Generate chapter content first.")
    
    # Create content directory within the course directory
    content_dir = os.path.join(course_dir, "content")
    os.makedirs(content_dir, exist_ok=True)
    
    splitter = ContentSplitter()
    try:
        created_files = splitter.split_chapter_content(
            chapter_num, 
            chapter_content_file,
            course_structure_file,
            content_dir
        )
        
        if not created_files:
            raise click.ClickException("Failed to split chapter content. See error above for details.")
            
        click.echo(f"Chapter {chapter_num} content split into {len(created_files)} step files in the {content_dir} directory.")
    except Exception as e:
        print("Error during content splitting:", e)
        raise

@cli.command()
@click.argument('chapter_num', type=int)
def generate_and_split(chapter_num: int):
    """Generate chapter content and split it into individual step files in one command"""
    # First generate the chapter content
    ctx = click.Context(generate_chapter)
    click.echo("Step 1: Generating chapter content")
    generate_chapter.callback(chapter_num)
    
    # Then split it into step files
    click.echo("\nStep 2: Splitting content into step files")
    split_chapter.callback(chapter_num)
    
    click.echo("\nCompleted! Chapter content has been generated and split into step files.")

@cli.command()
@click.argument('chapter_num', type=int)
def generate_code(chapter_num: int):
    """Generate code for a specific chapter based on content files"""
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        print("OPENAI_API_KEY environment variable not set")
        raise click.ClickException("OPENAI_API_KEY environment variable not set")
    
    click.echo(f"Generating code for chapter {chapter_num}")
    
    # Directories and files
    output_dir = 'out'
    main_course_structure_file = os.path.join(output_dir, 'course_outline.yaml')
    code_prompt_path = os.path.join(os.path.dirname(__file__), '..', 'prompts', 'code_generation.txt')
    
    # Check if required files exist
    if not os.path.exists(main_course_structure_file):
        raise click.ClickException(f"Course structure file not found at {main_course_structure_file}. Generate an outline first.")
    
    if not os.path.exists(code_prompt_path):
        raise click.ClickException(f"Code generation prompt file not found at {code_prompt_path}.")
    
    # Load the course structure to get the slug
    with open(main_course_structure_file, 'r') as f:
        course_structure = yaml.safe_load(f)
    
    # Get the slug, or create one from the title if it doesn't exist
    slug = course_structure.get('slug')
    if not slug and 'title' in course_structure:
        slug = course_structure['title'].lower().replace(' ', '-').replace('.', '').replace('/', '-')
        print(f"No slug found in course structure, using derived slug: {slug}")
    
    if not slug:
        raise click.ClickException("No slug or title found in course structure.")
    
    # Create course-specific directories
    course_dir = os.path.join(output_dir, slug)
    content_dir = os.path.join(course_dir, 'content')
    code_dir = os.path.join(course_dir, 'steps')
    
    # Use course_outline.yaml from the course directory
    course_structure_file = os.path.join(course_dir, 'course_outline.yaml')
    if not os.path.exists(course_structure_file):
        # If it doesn't exist, copy the main one to the course directory
        import shutil
        shutil.copy2(main_course_structure_file, course_structure_file)
        print(f"Copied course outline to {course_structure_file}")
    
    # Check if content files exist for this chapter
    if not os.path.exists(content_dir):
        raise click.ClickException(f"Content directory not found at {content_dir}. Generate and split chapter content first.")
    
    # Create output directory if it doesn't exist
    os.makedirs(code_dir, exist_ok=True)
    
    generator = CodeGenerator(api_key)
    try:
        success = generator.generate_code_for_chapter(
            chapter_num=chapter_num,
            content_dir=content_dir,
            output_dir=code_dir,
            course_structure_file=course_structure_file
        )
        
        if not success:
            raise click.ClickException(f"Failed to generate code for chapter {chapter_num}. See error above for details.")
            
        click.echo(f"Code for chapter {chapter_num} generated successfully in {code_dir}/{chapter_num}")
    except Exception as e:
        print(f"Error during code generation: {e}")
        raise

@cli.command()
def generate_all_code():
    """Generate code for all chapters based on content files"""
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        print("OPENAI_API_KEY environment variable not set")
        raise click.ClickException("OPENAI_API_KEY environment variable not set")
    
    click.echo("Generating code for all chapters")
    
    # Directories and files
    output_dir = 'out'
    main_course_structure_file = os.path.join(output_dir, 'course_outline.yaml')
    code_prompt_path = os.path.join(os.path.dirname(__file__), '..', 'prompts', 'code_generation.txt')
    
    # Check if required files exist
    if not os.path.exists(main_course_structure_file):
        raise click.ClickException(f"Course structure file not found at {main_course_structure_file}. Generate an outline first.")
    
    if not os.path.exists(code_prompt_path):
        raise click.ClickException(f"Code generation prompt file not found at {code_prompt_path}.")
    
    # Load the course structure to get the slug
    with open(main_course_structure_file, 'r') as f:
        course_structure = yaml.safe_load(f)
    
    # Get the slug, or create one from the title if it doesn't exist
    slug = course_structure.get('slug')
    if not slug and 'title' in course_structure:
        slug = course_structure['title'].lower().replace(' ', '-').replace('.', '').replace('/', '-')
        print(f"No slug found in course structure, using derived slug: {slug}")
    
    if not slug:
        raise click.ClickException("No slug or title found in course structure.")
    
    # Create course-specific directories
    course_dir = os.path.join(output_dir, slug)
    content_dir = os.path.join(course_dir, 'content')
    code_dir = os.path.join(course_dir, 'steps')
    
    # Use course_outline.yaml from the course directory
    course_structure_file = os.path.join(course_dir, 'course_outline.yaml')
    if not os.path.exists(course_structure_file):
        # If it doesn't exist, copy the main one to the course directory
        import shutil
        shutil.copy2(main_course_structure_file, course_structure_file)
        print(f"Copied course outline to {course_structure_file}")
    
    # Check if content files exist
    if not os.path.exists(content_dir):
        raise click.ClickException(f"Content directory not found at {content_dir}. Generate and split chapter content first.")
    
    # Create output directory if it doesn't exist
    os.makedirs(code_dir, exist_ok=True)
    
    try:
        if 'chapters' not in course_structure:
            raise click.ClickException("Invalid course structure: 'chapters' not found.")
            
        num_chapters = len(course_structure['chapters'])
        
        generator = CodeGenerator(api_key)
        for chapter_num in range(1, num_chapters + 1):
            click.echo(f"\nGenerating code for chapter {chapter_num} of {num_chapters}...")
            
            success = generator.generate_code_for_chapter(
                chapter_num=chapter_num,
                content_dir=content_dir,
                output_dir=code_dir,
                course_structure_file=course_structure_file
            )
            
            if not success:
                click.echo(f"Failed to generate code for chapter {chapter_num}. Continuing with next chapter.")
        
        click.echo("\nCode generation complete for all chapters.")
    except Exception as e:
        print(f"Error during code generation: {e}")
        raise

cli.add_command(generate_outline)
cli.add_command(generate_chapter)
cli.add_command(split_chapter)
cli.add_command(generate_and_split)
cli.add_command(generate_code)
cli.add_command(generate_all_code)

if __name__ == '__main__':
    cli()