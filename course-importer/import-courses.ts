import { PrismaClient } from "@prisma/client";
import * as fs from "fs/promises";
import * as path from "path";
import chalk from "chalk";
import yaml from "js-yaml";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface Chapter {
  value: number;
  label: string;
}

interface Step {
  id: number;
  chapter: number;
  part: number;
  label: string;
  canRun: boolean;
  openFile: string;
  testProject: string;
  checks: any[];
}

interface CourseMetadata {
  chapters: Chapter[];
  steps: Step[];
}

const prisma = new PrismaClient();

async function loadMetadata(course: string): Promise<CourseMetadata> {
  try {
    const metadataPath = path.join(process.cwd(), "..", "courses", course, "metadata.yaml");
    const metadataContent = await fs.readFile(metadataPath, "utf-8");
    return yaml.load(metadataContent) as CourseMetadata;
  } catch (err) {
    console.error(chalk.red(`Error loading metadata for ${course}:`, err));
    return { chapters: [], steps: [] };
  }
}

async function importCourses() {
  try {
    const coursesDir = path.join(process.cwd(), "..", "courses");
    const courses = await fs.readdir(coursesDir);
    let totalSteps = 0;
    let processedSteps = 0;
    let errors = 0;

    // Process each course
    for (const course of courses) {
      try {
        const metadata = await loadMetadata(course);
        totalSteps += metadata.steps.length;

        console.log(chalk.blue(`Processing course: ${course}`));
        console.log(chalk.blue(`Found ${metadata.steps.length} steps`));

        for (const step of metadata.steps) {
          try {
            const contentPath = path.join(coursesDir, course, "content", `${step.chapter}.${step.part}.md`);

            let markdown = "";
            try {
              markdown = await fs.readFile(contentPath, "utf-8");
            } catch (err) {
              console.warn(chalk.yellow(`⚠ No content file found for ${course} Step ${step.chapter}.${step.part}`));
            }

            // Create or update the tutorial step
            await prisma.tutorialStep.upsert({
              where: {
                tutorialId_chapter_part: {
                  tutorialId: course,
                  chapter: step.chapter,
                  part: step.part,
                },
              },
              create: {
                tutorialId: course,
                chapter: step.chapter,
                part: step.part,
                label: step.label,
                markdown: markdown,
                openFile: step.openFile,
                testProject: step.testProject,
                checks: step.checks,
                canRun: step.canRun,
              },
              update: {
                label: step.label,
                markdown: markdown,
                openFile: step.openFile,
                testProject: step.testProject,
                checks: step.checks,
                canRun: step.canRun,
              },
            });

            processedSteps++;
            console.log(
              chalk.green(
                `✓ Processed ${course} - Step ${step.chapter}.${step.part}`,
                `(${processedSteps}/${totalSteps})`
              )
            );
          } catch (err) {
            errors++;
            console.error(chalk.red(`Error processing step ${step.chapter}.${step.part} in ${course}:`, err));
          }
        }
      } catch (err) {
        console.error(chalk.red(`Error processing course ${course}:`, err));
      }
    }

    console.log(chalk.blue("\nImport Summary:"));
    console.log(chalk.green(`Successfully processed: ${processedSteps} steps`));
    if (errors > 0) {
      console.log(chalk.red(`Errors encountered: ${errors} steps`));
    }
  } catch (err) {
    console.error(chalk.red("Failed to import courses:", err));
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Add command line argument support
const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(`
Usage: npm run import-courses [options]

Options:
  --help, -h     Show this help message
  --course=name  Import specific course only
  `);
  process.exit(0);
}

const courseArg = args.find((arg) => arg.startsWith("--course="));
if (courseArg) {
  const courseName = courseArg.split("=")[1];
  console.log(chalk.blue(`Importing single course: ${courseName}`));
}

importCourses();
