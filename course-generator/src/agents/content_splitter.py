import os
import re
import yaml
from typing import List

class ContentSplitter:
    def __init__(self):
        pass
        
    def split_chapter_content(self, chapter_num: int, content_file: str, course_structure_file: str, output_dir: str) -> List[str]:
        """
        Split chapter content into step files.
        
        Args:
            chapter_num (int): Chapter number
            content_file (str): Path to the chapter content markdown file
            course_structure_file (str): Path to the course structure YAML file
            output_dir (str): Directory to save the step files
            
        Returns:
            List[str]: List of created file paths
        """
        print(f"Splitting chapter {chapter_num} content from {content_file}")
        
        # Read the chapter content
        with open(content_file, 'r') as f:
            content = f.read()
        
        # Get step titles from the course structure
        with open(course_structure_file, 'r') as f:
            course = yaml.safe_load(f)
            
        # Make sure the chapter exists
        if not course or 'chapters' not in course or chapter_num > len(course['chapters']):
            print(f"Chapter {chapter_num} not found in course structure")
            return []
            
        chapter = course['chapters'][chapter_num - 1]
        if 'steps' not in chapter:
            print(f"No steps found for chapter {chapter_num}")
            return []
            
        steps = chapter['steps']
        step_titles = [step['title'] for step in steps]
        print(f"Found {len(step_titles)} step titles in course structure")
        
        # Split content into sections by ## headings
        sections = re.split(r'^##\s+', content, flags=re.MULTILINE)
        
        # Skip the first section if it's empty
        if sections and not sections[0].strip():
            sections = sections[1:]
        
        print(f"Found {len(sections)} sections in content")
        
        # Ensure we have the same number of sections as steps
        if len(sections) != len(step_titles):
            print(f"Warning: Number of sections ({len(sections)}) does not match number of steps ({len(step_titles)})")
            
        # Create output directory if it doesn't exist
        os.makedirs(output_dir, exist_ok=True)
        
        created_files = []
        
        # Write each section to a separate file
        for idx, section in enumerate(sections):
            if idx >= len(step_titles):
                print(f"Warning: No title found for section {idx + 1}, skipping")
                continue
                
            # Use step title in filename
            title = step_titles[idx]
            step_number = idx + 1
            
            # Create filename as chapter.step.md
            filename = f"{chapter_num}.{step_number}.md"
            filepath = os.path.join(output_dir, filename)
            
            # Add the title back to the content
            section_with_title = f"## {title}\n\n{section.strip()}"
            
            with open(filepath, 'w') as f:
                f.write(section_with_title)
                
            print(f"Created {filepath}")
            created_files.append(filepath)
            
        return created_files 