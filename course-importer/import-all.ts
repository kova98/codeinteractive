import { spawn } from "child_process";
import { join } from "path";

const course = process.argv[2];
const args = course ? [course] : [];

// Get path to npm executable
const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";

async function runCommand(command: string, args: string[]) {
  return new Promise((resolve, reject) => {
    const process = spawn(npmCmd, ["run", command, "--", ...args], {
      stdio: "inherit",
      shell: true,
    });
    process.on("close", (code) => (code === 0 ? resolve(null) : reject(code)));
  });
}

async function main() {
  await runCommand("import-content", args);
  await runCommand("import-code", args);
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
