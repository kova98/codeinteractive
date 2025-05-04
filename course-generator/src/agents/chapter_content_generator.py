import os
import openai
import yaml

class ChapterContentGenerator:
    def __init__(self, api_key: str, content_prompt_path: str):
        self.client = openai.Client(api_key=api_key)
        with open(content_prompt_path, 'r') as f:
            self.content_prompt = f.read()

    def generate_chapter_content(self, chapter_num: int, course_structure_path: str, out_dir: str = 'out'):
        try:
            # Load course structure from YAML file
            with open(course_structure_path, 'r') as f:
                course_structure = f.read()
            
            # Format the prompt with chapter number and course structure
            prompt = self.content_prompt.format(
                chapter_num=chapter_num,
                course_structure=course_structure
            )
            
            # Parse the course structure to get the chapter title for better logging
            structure_data = yaml.safe_load(course_structure)
            if 'chapters' in structure_data and chapter_num <= len(structure_data['chapters']):
                chapter_title = structure_data['chapters'][chapter_num - 1]['title']
                print(f"[DEBUG] Generating content for chapter {chapter_num}: {chapter_title}")
            else:
                print(f"[DEBUG] Generating content for chapter {chapter_num}")
                
            print(f"[DEBUG] Sending prompt to OpenAI API...")
            
            response = self.client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )
            
            content = response.choices[0].message.content.strip()
            print(f"[DEBUG] Received content from OpenAI API.")
            
            return content
        except Exception as e:
            print(f"[ERROR] Failed to generate chapter content: {e}")
            return None 