import os
import yaml
import openai
from typing import Dict, List, Optional, Any

class CodeGenerator:
    """Agent for generating code for tutorial steps based on content files"""
    
    def __init__(self, api_key: str):
        """Initialize the CodeGenerator with the OpenAI API key"""
        self.api_key = api_key
        openai.api_key = api_key
        # Load the prompt template
        prompt_path = os.path.join(os.path.dirname(__file__), '..', '..', 'prompts', 'code_generation.txt')
        with open(prompt_path, 'r') as f:
            self.prompt_template = f.read()
    
    def generate_code_for_chapter(self, chapter_num: int, content_dir: str, output_dir: str, course_structure_file: str) -> bool:
        """
        Generate code for all steps in a chapter based on content files.
        
        Args:
            chapter_num: The chapter number to generate code for
            content_dir: Directory containing the content files (e.g., 'out/content')
            output_dir: Directory to write the generated code (e.g., 'out/steps')
            course_structure_file: Path to the course structure YAML file
            
        Returns:
            bool: True if code was successfully generated, False otherwise
        """
        try:
            # Load course structure
            with open(course_structure_file, 'r') as f:
                course_structure = yaml.safe_load(f)
            
            # Validate chapter exists
            if chapter_num > len(course_structure['chapters']):
                print(f"Error: Chapter {chapter_num} not found in course structure")
                return False
                
            chapter = course_structure['chapters'][chapter_num - 1]
            steps = chapter.get('steps', [])
            
            # Create chapter directory in output dir
            chapter_dir = os.path.join(output_dir, str(chapter_num))
            os.makedirs(chapter_dir, exist_ok=True)
            
            # Keep track of files from previous steps to provide context
            previous_step_files = {}
            
            # For each step in the chapter
            for step_index, step in enumerate(steps, 1):
                # Create step directory
                step_dir = os.path.join(chapter_dir, str(step_index))
                os.makedirs(step_dir, exist_ok=True)
                
                # Special case: Chapter 1, Step 1 is always just an empty README.md
                if chapter_num == 1 and step_index == 1:
                    print(f"Creating special case for Chapter 1, Step 1: Empty README.md")
                    readme_path = os.path.join(step_dir, "README.md")
                    with open(readme_path, 'w') as f:
                        f.write("")
                    previous_step_files["README.md"] = ""
                    print(f"Generated 1 code file for Chapter {chapter_num}, Step {step_index}")
                    continue
                
                # Read the content file for this step
                content_file = os.path.join(content_dir, f"{chapter_num}.{step_index}.md")
                if not os.path.exists(content_file):
                    print(f"Warning: Content file {content_file} not found, skipping step {step_index}")
                    continue
                    
                with open(content_file, 'r') as f:
                    step_content = f.read()
                
                # Generate code for this step
                code_files = self._generate_code_for_step(
                    chapter_num=chapter_num,
                    step_num=step_index,
                    step_title=step.get('title', ''),
                    step_content=step_content,
                    course_structure=course_structure,
                    previous_step_files=previous_step_files
                )
                
                # Save generated code files
                for file_path, file_content in code_files.items():
                    full_path = os.path.join(step_dir, file_path)
                    
                    # Create parent directories if needed
                    os.makedirs(os.path.dirname(full_path), exist_ok=True)
                    
                    with open(full_path, 'w') as f:
                        f.write(file_content)
                
                # Update previous step files for next iteration
                previous_step_files = code_files
                        
                print(f"Generated {len(code_files)} code files for Chapter {chapter_num}, Step {step_index}")
                
            return True
                
        except Exception as e:
            print(f"Error generating code for chapter {chapter_num}: {str(e)}")
            return False
    
    def _generate_code_for_step(self, chapter_num: int, step_num: int, step_title: str, 
                               step_content: str, course_structure: Dict[str, Any],
                               previous_step_files: Dict[str, str] = None) -> Dict[str, str]:
        """
        Generate code files for a specific step based on its content.
        
        Args:
            chapter_num: The chapter number
            step_num: The step number
            step_title: The title of the step
            step_content: The content of the step (markdown)
            course_structure: The full course structure
            previous_step_files: Files from the previous step for context
            
        Returns:
            Dict[str, str]: Dictionary mapping file paths to file contents
        """
        if previous_step_files is None:
            previous_step_files = {}
            
        # If we're not at the first step, provide context from previous step
        previous_files_str = ""
        if previous_step_files:
            previous_files_str = "Previous step's files:\n\n"
            for file_name, file_content in previous_step_files.items():
                previous_files_str += f"--- Previous {file_name} ---\n{file_content}\n--- End Previous {file_name} ---\n\n"
        
        # Use OpenAI to generate the code for this step
        prompt = self._create_code_generation_prompt(
            chapter_num=chapter_num,
            step_num=step_num,
            step_title=step_title,
            step_content=step_content,
            course_structure=course_structure,
            previous_files_str=previous_files_str
        )
        
        try:
            response = openai.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are an expert code generator for interactive coding tutorials. Your task is to generate code files for a specific tutorial step based on the content description."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=3000
            )
            
            # Parse the response to extract the generated code files
            content = response.choices[0].message.content
            return self._parse_code_files(content)
            
        except Exception as e:
            print(f"Error generating code for step {step_num}: {str(e)}")
            return {}
    
    def _create_code_generation_prompt(self, chapter_num: int, step_num: int, step_title: str, 
                                     step_content: str, course_structure: Dict[str, Any],
                                     previous_files_str: str = "") -> str:
        """Create a prompt for generating code for a step"""
        # Build a prompt that includes context from the course structure and step content
        course_structure_yaml = yaml.dump(course_structure, default_flow_style=False)
        
        # Use the template from the file with string formatting
        prompt = self.prompt_template.format(
            chapter_num=chapter_num,
            step_num=step_num,
            step_title=step_title,
            step_content=step_content,
            course_structure_yaml=course_structure_yaml
        )
        
        # Add previous files context if available
        if previous_files_str:
            prompt += "\n\n" + previous_files_str
            
        return prompt
    
    def _parse_code_files(self, content: str) -> Dict[str, str]:
        """
        Parse the generated code files from the API response.
        Expects format: ---filename.ext---\ncontent\n---END---
        
        Returns:
            Dict[str, str]: Dictionary mapping file paths to file contents
        """
        files = {}
        lines = content.split('\n')
        
        current_file = None
        current_content = []
        
        for line in lines:
            if line.startswith('---') and line.endswith('---') and not line == '---END---':
                # Start of a new file
                if current_file is not None:
                    # Save previous file if exists
                    files[current_file] = '\n'.join(current_content)
                
                # Extract new filename (remove --- from start and end)
                current_file = line[3:-3]
                current_content = []
            elif line == '---END---':
                # End of current file
                if current_file is not None:
                    files[current_file] = '\n'.join(current_content)
                    current_file = None
                    current_content = []
            elif current_file is not None:
                # Add line to current file content
                current_content.append(line)
        
        # Handle case where the last file doesn't have an END marker
        if current_file is not None:
            files[current_file] = '\n'.join(current_content)
            
        return files 