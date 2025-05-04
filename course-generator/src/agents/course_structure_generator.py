import os
import openai

class CourseStructureGenerator:
    def __init__(self, api_key: str, structure_prompt_path: str):
        self.client = openai.Client(api_key=api_key)
        with open(structure_prompt_path, 'r') as f:
            self.structure_prompt = f.read()

    def generate_outline(self, topic: str, out_dir: str = 'out'):
        try:
            prompt = self.structure_prompt.format(topic=topic)
            print("[DEBUG] Sending prompt to OpenAI API...")
            response = self.client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )
            yaml_content = response.choices[0].message.content.strip()
            print("[DEBUG] Received YAML content from OpenAI API.")
            return yaml_content
        except Exception as e:
            print(f"[ERROR] Failed to generate outline: {e}")
            return None 