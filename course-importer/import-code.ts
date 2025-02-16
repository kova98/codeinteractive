import * as fs from "fs/promises";
import * as path from "path";
import chalk from "chalk";
import yaml from "js-yaml";
import { CleanOptions, simpleGit } from "simple-git";
import type { CourseMetadata, Step } from "./types";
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

async function pushBranch(coursePath: string, step: Step, repo: string) {
  const branchName = `${step.chapter}.${step.part}`;
  const stepPath = path.join(coursePath, "steps", step.chapter.toString(), step.part.toString());

  // Check if step directory exists
  const stepExists = await fs
    .access(stepPath)
    .then(() => true)
    .catch(() => false);
  if (!stepExists) {
    console.log(chalk.yellow(`⚠ No code found for step ${step.chapter}.${step.part} (${stepPath})`));
    return;
  }

  try {
    const git = simpleGit();

    // Create .temp directory if it doesn't exist
    const tempDir = path.join(process.cwd(), ".temp");
    await fs.mkdir(tempDir, { recursive: true });

    // Clone repo if it doesn't exist
    const repoPath = path.join(tempDir, path.basename(repo, ".git"));
    if (
      !(await fs
        .access(repoPath)
        .then(() => true)
        .catch(() => false))
    ) {
      await git.clone(repo, repoPath);
    }

    // Switch to repo directory
    const repoGit = simpleGit(repoPath);

    // Create and checkout branch (or switch to it if it exists)
    const branches = await repoGit.branch();
    if (!branches.all.includes(branchName)) {
      await repoGit.checkoutLocalBranch(branchName);
    } else {
      await repoGit.checkout(branchName);
    }

    // Clear the repo directory (except .git)
    const files = await fs.readdir(repoPath);
    for (const file of files) {
      if (file !== ".git") {
        const filePath = path.join(repoPath, file);
        await fs.rm(filePath, { recursive: true, force: true });
      }
    }

    // Copy .gitignore from the course root if it exists
    const courseGitignorePath = path.join(coursePath, ".gitignore");
    const hasGitignore = await fs
      .access(courseGitignorePath)
      .then(() => true)
      .catch(() => false);

    if (hasGitignore) {
      await fs.copyFile(courseGitignorePath, path.join(repoPath, ".gitignore"));
    }

    // Copy vscode directory from the course root and rename it to .vscode
    const courseVscodePath = path.join(coursePath, "vscode");
    const hasVscode = await fs
      .access(courseVscodePath)
      .then(() => true)
      .catch(() => false);

    if (hasVscode) {
      await fs.cp(courseVscodePath, path.join(repoPath, ".vscode"), { recursive: true });
    }

    // Copy code from step directory to repo
    await fs.cp(stepPath, repoPath, { recursive: true });

    // Add all changes, respecting .gitignore
    await repoGit.add(".");

    await repoGit.clean(CleanOptions.FORCE);

    // Commit changes
    await repoGit.commit(`Update step ${step.chapter}.${step.part} code`);

    // Push branch
    await repoGit.push("origin", branchName, ["--force"]);

    console.log(chalk.green(`✓ Pushed code for step ${step.chapter}.${step.part} to branch ${branchName}`));
  } catch (err) {
    console.error(chalk.red(`Error pushing branch ${branchName}:`, err));
    throw err;
  }
}

async function importCode(specificCourse?: string) {
  try {
    const coursesDir = path.join(process.cwd(), "..", "courses");

    // Get all course directories
    const availableCourses = (await fs.readdir(coursesDir, { withFileTypes: true }))
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => dirent.name);

    // let's not fuck up the old course
    availableCourses.splice(availableCourses.indexOf("dotnet-unit-testing"), 1);

    // If specific course is provided, verify it exists BEFORE proceeding
    if (specificCourse) {
      if (!availableCourses.includes(specificCourse)) {
        console.error(chalk.red(`Course '${specificCourse}' not found`));
        console.error(chalk.blue(`Available courses: ${availableCourses.join(", ")}`));
        process.exit(1);
      }
      console.log(chalk.blue(`Processing course: ${specificCourse}`));
      return processCourse(coursesDir, specificCourse);
    }

    // Process all courses if no specific course provided
    console.log(chalk.blue(`Processing all courses`));
    for (const course of availableCourses) {
      console.log(chalk.blue(`Processing course: ${course}`));
      await processCourse(coursesDir, course);
    }
  } catch (err) {
    console.error(chalk.red("Failed to import code:", err));
    process.exit(1);
  }
}

async function processCourse(coursesDir: string, course: string) {
  try {
    const metadata = await loadMetadata(course);

    if (!metadata.repo) {
      console.log(chalk.yellow(`Skipping ${course} - no repo defined`));
      return;
    }

    for (const step of metadata.steps) {
      try {
        await pushBranch(path.join(coursesDir, course), step, metadata.repo);
      } catch (err) {
        console.error(chalk.red(`Error processing branch ${step.chapter}.${step.part} in ${course}:`, err));
      }
    }
  } catch (err) {
    console.error(chalk.red(`Error processing course ${course}:`, err));
  }
}

const course = process.argv[2]; // The course id

importCode(course);
