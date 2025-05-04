import click
import os
import yaml
from dotenv import load_dotenv
from src.agents.course_structure_generator import CourseStructureGenerator
from src.agents.chapter_content_generator import ChapterContentGenerator
from src.agents.content_splitter import ContentSplitter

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
    
    print("API key loaded:", api_key)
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
        
        click.echo(f"Outline saved to {output_file}")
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
    
    print("API key loaded:", api_key)
    click.echo(f"Generating content for chapter {chapter_num}")
    
    # Always read from out/course_outline.yaml and save to out/chapter_content_{chapter_num}.md
    output_dir = 'out'
    course_structure_file = os.path.join(output_dir, 'course_outline.yaml')
    output_file = os.path.join(output_dir, f'chapter_content_{chapter_num}.md')
    
    # Check if course structure exists
    if not os.path.exists(course_structure_file):
        raise click.ClickException(f"Course structure file not found at {course_structure_file}. Generate an outline first.")
    
    # Create output directory if it doesn't exist
    os.makedirs(output_dir, exist_ok=True)
    
    content_prompt_path = os.path.join(os.path.dirname(__file__), '..', 'prompts', 'chapter_content.txt')
    print(f"Looking for content prompt file at: {content_prompt_path}")
    
    generator = ChapterContentGenerator(api_key, content_prompt_path)
    print("Calling generate_chapter_content...")  # Debug
    try:
        # Load course structure to validate chapter number
        with open(course_structure_file, 'r') as f:
            course_structure = yaml.safe_load(f)
        
        # Validate chapter number
        if 'chapters' not in course_structure or chapter_num > len(course_structure['chapters']):
            raise click.ClickException(f"Invalid chapter number: {chapter_num}. The course has {len(course_structure['chapters'])} chapters.")
        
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
    
    # Always read from out/course_outline.yaml and out/chapter_content_{chapter_num}.md
    # and save to out/content/{chapter_num}.{step_num}.md
    output_dir = 'out/content'
    course_structure_file = os.path.join('out', 'course_outline.yaml')
    chapter_content_file = os.path.join('out', f'chapter_content_{chapter_num}.md')
    
    # Check if required files exist
    if not os.path.exists(course_structure_file):
        raise click.ClickException(f"Course structure file not found at {course_structure_file}. Generate an outline first.")
    
    if not os.path.exists(chapter_content_file):
        raise click.ClickException(f"Chapter content file not found at {chapter_content_file}. Generate chapter content first.")
    
    # Create output directory if it doesn't exist
    os.makedirs(output_dir, exist_ok=True)
    
    splitter = ContentSplitter()
    try:
        created_files = splitter.split_chapter_content(
            chapter_num, 
            chapter_content_file,
            course_structure_file,
            output_dir
        )
        
        if not created_files:
            raise click.ClickException("Failed to split chapter content. See error above for details.")
            
        click.echo(f"Chapter {chapter_num} content split into {len(created_files)} step files in the {output_dir} directory.")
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

cli.add_command(generate_outline)
cli.add_command(generate_chapter)
cli.add_command(split_chapter)
cli.add_command(generate_and_split)

if __name__ == '__main__':
    cli()