import { PrismaClient } from "@prisma/client";
import * as fs from "fs/promises";
import * as path from "path";
import chalk from "chalk";
import yaml from "js-yaml";
import type { CourseMetadata } from "./types";
import dotenv from "dotenv";
import { join } from "path";
import { existsSync } from "fs";

const envPath = join(process.cwd(), ".env.local");

// Check if .env.local exists
if (!existsSync(envPath)) {
  console.error(chalk.red("Error: .env.local file not found"));
  console.log(chalk.blue("Please create .env.local with DATABASE_URL"));
  process.exit(1);
}

// Load .env.local file
dotenv.config({ path: envPath });

// Verify DATABASE_URL exists
if (!process.env.DATABASE_URL) {
  console.error(chalk.red("Error: DATABASE_URL not found in .env.local"));
  console.log(chalk.blue("Please add DATABASE_URL to .env.local"));
  process.exit(1);
}

const prisma = new PrismaClient();

async function loadMetadata(course: string): Promise<CourseMetadata> {
  try {
    const metadataPath = path.join(process.cwd(), "..", "courses", course, "metadata.yaml");
    const metadataContent = await fs.readFile(metadataPath, "utf-8");
    return yaml.load(metadataContent) as CourseMetadata;
  } catch (err) {
    console.error(chalk.red(`Error loading metadata for ${course}:`, err));
    return { chapters: [], steps: [], repo: "" };
  }
}

async function importContent(specificCourse?: string) {
  try {
    const coursesDir = path.join(process.cwd(), "..", "courses");

    // Get all course directories
    const courses = await fs.readdir(coursesDir);

    // let's not fuck up the old course
    courses.splice(courses.indexOf("dotnet-unit-testing"), 1);

    // If specific course is provided, verify it exists
    if (specificCourse) {
      if (!courses.includes(specificCourse)) {
        console.error(chalk.red(`Course '${specificCourse}' not found`));
        console.error(chalk.blue(`Available courses: ${courses.join(", ")}`));
        process.exit(1);
      }
      // Filter to only process the specified course
      courses.length = 0;
      courses.push(specificCourse);
    }

    let totalSteps = 0;
    let processedSteps = 0;
    let totalChapters = 0;
    let processedChapters = 0;
    let errors = 0;

    // Process each course
    for (const course of courses) {
      try {
        const metadata = await loadMetadata(course);
        totalSteps += metadata.steps.length;
        totalChapters += metadata.chapters.length;

        console.log(chalk.blue(`Processing course: ${course}`));
        console.log(chalk.blue(`Found ${metadata.chapters.length} chapters and ${metadata.steps.length} steps`));

        // Process chapters first
        for (const chapter of metadata.chapters) {
          try {
            await prisma.tutorialChapter.upsert({
              where: {
                tutorialId_number: {
                  tutorialId: course,
                  number: chapter.value,
                },
              },
              create: {
                tutorialId: course,
                number: chapter.value,
                title: chapter.label,
              },
              update: {
                title: chapter.label,
              },
            });

            processedChapters++;
            console.log(
              chalk.green(`✓ Processed ${course} - Chapter ${chapter.value}`, `(${processedChapters}/${totalChapters})`)
            );
          } catch (err) {
            errors++;
            console.error(chalk.red(`Error processing chapter ${chapter.value} in ${course}:`, err));
          }
        }

        // Then process steps
        for (const step of metadata.steps) {
          try {
            const contentPath = path.join(coursesDir, course, "content", `${step.chapter}.${step.part}.md`);

            let markdown = "";
            try {
              markdown = await fs.readFile(contentPath, "utf-8");
            } catch (err) {
              console.warn(chalk.yellow(`⚠ No content file found for ${course} Step ${step.chapter}.${step.part}`));
            }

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
    console.log(chalk.green(`Successfully processed: ${processedChapters} chapters`));
    console.log(chalk.green(`Successfully processed: ${processedSteps} steps`));
    if (errors > 0) {
      console.log(chalk.red(`Errors encountered: ${errors} items`));
    }
  } catch (err) {
    console.error(chalk.red("Failed to import courses:", err));
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Replace command line argument handling with this:
const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(`
Usage: npm run import-content [course]
       npm run import-content [options]

Arguments:
  course         Name of specific course to import

Options:
  --help, -h     Show this help message
`);
  process.exit(0);
}

// Get course from first argument
const course = args[0];

// Run the import
importContent(course);
