# Generator

Generator is a utility that will:

1. Given a course topic
2. Generate an outline for the course that includes all chapters and steps outline
3. From the outline, generate the metadata file without checks and file specifics
4. From the outline, generate the content for each step
5. From the content, generate the checks for each step
6. From the content, generate the code for each chapter
7. Validate that the code steps can build
8. Validate that the checks work and are correct

## Usage

```bash

# Enter venv
python3 -m venv venv --system-site-packages
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# First, generate the course outline
python -m src.cli generate-outline "Your Course Topic"

# Then, for each chapter, generate and split the content
python -m src.cli generate-and-split 1
python -m src.cli generate-and-split 2

# Or, use individual commands for more control
python -m src.cli generate-chapter 1
python -m src.cli split-chapter 1

# Generate code for a specific chapter
python -m src.cli generate-code 1

# Generate code for all chapters
python -m src.cli generate-all-code

```

## Generating course outline training data

```bash
python src/generate_training_data.py
```

