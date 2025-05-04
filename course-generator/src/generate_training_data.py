#!/usr/bin/env python3
import os
import glob
import json
import yaml

def generate_training_data():
    """
    Reads YAML files from the training directory and converts them to a training data JSON format.
    Each YAML file should contain a course outline. The script outputs a training_data.jsonl file
    where each line is a complete JSON object for fine-tuning.
    """
    # Get all YAML files in the training directory
    yaml_files = glob.glob(os.path.join('training', 'dotnet_*.yaml'))
    
    if not yaml_files:
        print("No YAML files found in the training directory.")
        return
    
    training_data = []
    
    # Process each YAML file
    for yaml_file in yaml_files:
        try:
            # Read the raw file content to preserve formatting
            with open(yaml_file, 'r') as f:
                yaml_content_raw = f.read()
            
            # Also parse the YAML for validation and to get the title
            with open(yaml_file, 'r') as f:
                yaml_content = yaml.safe_load(f)
            
            # Extract topic from filename (e.g., dotnet_url_shortener.yaml -> URL Shortener)
            filename = os.path.basename(yaml_file)
            topic = filename.replace('dotnet_', '').replace('.yaml', '').replace('_', ' ')
            topic = ' '.join(word.capitalize() for word in topic.split())
            
            # Create a training example in the required format
            training_example = {
                "messages": [
                    {
                        "role": "system",
                        "content": "You are an expert at creating detailed, practical tutorial outlines for .NET applications."
                    },
                    {
                        "role": "user",
                        "content": f"Create a course outline for a .NET {topic}"
                    },
                    {
                        "role": "assistant",
                        "content": yaml_content_raw  # Use the raw content to preserve formatting
                    }
                ]
            }
            
            training_data.append(training_example)
            print(f"Processed: {filename} - {topic}")
            
        except Exception as e:
            print(f"Error processing {yaml_file}: {e}")
    
    # Write to JSONL file (one JSON object per line)
    output_file = 'training/training_data.jsonl'
    with open(output_file, 'w') as f:
        for example in training_data:
            f.write(json.dumps(example) + '\n')
    
    print(f"\nGenerated training data with {len(training_data)} examples.")
    print(f"Output saved to: {output_file}")
    
    # Also create a regular JSON file with an array of examples
    output_file_json = 'training/training_data.json'
    with open(output_file_json, 'w') as f:
        json.dump(training_data, f, indent=2)
    
    print(f"Also saved as: {output_file_json}")

if __name__ == "__main__":
    generate_training_data() 