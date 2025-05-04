import os
import re
import yaml

class ContentSplitter:
    def __init__(self):
        pass
        
    def split_chapter_content(self, chapter_num: int, chapter_content_path: str, course_structure_path: str, output_dir: str = 'out/content'):
        """
        Splits the chapter content into individual step files
        
        Args:
            chapter_num: The chapter number
            chapter_content_path: Path to the chapter content file
            course_structure_path: Path to the course structure YAML
            output_dir: Output directory for individual step files
        
        Returns:
            List of file paths that were created
        """
        try:
            # Load chapter content
            with open(chapter_content_path, 'r') as f:
                chapter_content = f.read()
                
            # Load course structure
            with open(course_structure_path, 'r') as f:
                course_structure = yaml.safe_load(f)
                
            # Get chapter info
            if 'chapters' not in course_structure or chapter_num > len(course_structure['chapters']):
                print(f"[ERROR] Invalid chapter number: {chapter_num}. The course has {len(course_structure['chapters'])} chapters.")
                return None
                
            chapter = course_structure['chapters'][chapter_num - 1]
            step_titles = [step['title'] for step in chapter['steps']]
            
            # Create output directory if it doesn't exist
            os.makedirs(output_dir, exist_ok=True)
            
            # Split content by step titles (## headings)
            # This regex matches Markdown h2 headings (## Title)
            step_contents = re.split(r'(?=^## )', chapter_content, flags=re.MULTILINE)
            
            # Remove any empty sections
            step_contents = [content.strip() for content in step_contents if content.strip()]
            
            # Make sure step_contents doesn't exceed the number of steps in the course structure
            if len(step_contents) > len(step_titles):
                print(f"[WARNING] More content sections ({len(step_contents)}) than steps in the course structure ({len(step_titles)}). Extra sections will be ignored.")
                step_contents = step_contents[:len(step_titles)]
            
            # Write each step to a separate file
            created_files = []
            for i, content in enumerate(step_contents, 1):
                file_path = os.path.join(output_dir, f"{chapter_num}.{i}.md")
                with open(file_path, 'w') as f:
                    f.write(content.strip())
                created_files.append(file_path)
                print(f"[INFO] Created file: {file_path}")
            
            return created_files
            
        except Exception as e:
            print(f"[ERROR] Failed to split chapter content: {e}")
            return None 