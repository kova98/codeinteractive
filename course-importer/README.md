# Course Importer

Tool for importing course content and code into the database.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` file:

```
DATABASE_URL="connection-string"
```

## Usage

Import all courses:

```bash
# import code
npm run import-code

# import content
npm run import-content

# import both
npm run import-all
```

Import specific course:

```bash
# import code
npm run import-code dotnet-todo-project

# import content
npm run import-content dotnet-todo-project

# import both
npm run import-all dotnet-todo-project
```
