#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const chalk = require("chalk");
const { Command } = require("commander");

const program = new Command();

// ---------------------------------------------
// PATHS (Spring Boot Standard Structure)
// ---------------------------------------------
const CHANGES_DIR = path.resolve("src/main/resources/db/changelog/changes");
const MASTER = path.resolve("src/main/resources/db/changelog/changelog-master.xml");

// ---------------------------------------------
// ALLOWED CONTEXTS
// ---------------------------------------------
const ALLOWED_CONTEXTS = ["dev", "qa", "uat", "staging", "prod", "local"];

// ---------------------------------------------
// UNIFIED ERROR HANDLER (OVERRIDES COMMANDER)
// ---------------------------------------------
program.exitOverride((err) => {
  // Commander errors always have code starting with "commander."
  if (err.code && err.code.startsWith("commander.")) {
    console.error(chalk.red(`❌ ${err.message}`));

    console.error(
      chalk.yellow(
        `✔ Usage example:\n   beynddb generate -m "create table" --context dev`
      )
    );

    process.exit(1);
  }

  // If it's not a Commander error, rethrow
  throw err;
});

// Override output styling
program.configureOutput({
  writeOut: (str) => console.log(str.trim()),
  writeErr: (str) =>
    console.error(chalk.red(`❌ ${str.trim().replace(/^error:\s*/, "")}`)),
});

// ---------------------------------------------
// HELPERS
// ---------------------------------------------
function validateContext(context) {
  if (!context || typeof context !== "string") {
    console.error(chalk.red("❌ Context is required."));
    console.error(chalk.yellow(`✔ Allowed: ${ALLOWED_CONTEXTS.join(", ")}`));
    process.exit(1);
  }

  const norm = context.toLowerCase();
  if (!ALLOWED_CONTEXTS.includes(norm)) {
    console.error(chalk.red(`❌ Invalid context '${context}'.`));
    console.error(chalk.yellow(`✔ Allowed: ${ALLOWED_CONTEXTS.join(", ")}`));
    process.exit(1);
  }

  return norm;
}

function timestamp() {
  const d = new Date();
  const pad = (n) => n.toString().padStart(2, "0");
  return (
    d.getFullYear() +
    pad(d.getMonth() + 1) +
    pad(d.getDate()) +
    "-" +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    pad(d.getSeconds())
  );
}

function normalize(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------------------------------------------
// GENERATE COMMAND IMPLEMENTATION
// ---------------------------------------------
function generate(message, context) {
  if (!message || message.trim().length === 0) {
    console.error(chalk.red("❌ Message cannot be empty."));
    console.error(
      chalk.yellow(
        '✔ Usage: beynddb generate -m "create audit table" --context dev'
      )
    );
    process.exit(1);
  }

  const ctx = validateContext(context);

  if (!fs.existsSync(CHANGES_DIR)) {
    console.error(chalk.red(`❌ Directory not found:`));
    console.error(chalk.yellow(`   ${CHANGES_DIR}`));
    process.exit(1);
  }

  if (!fs.existsSync(MASTER)) {
    console.error(chalk.red(`❌ File not found:`));
    console.error(chalk.yellow(`   ${MASTER}`));
    process.exit(1);
  }

  const ts = timestamp();
  const msg = normalize(message);
  const filename = `${ts}-${msg}.sql`;
  const fullPath = path.join(CHANGES_DIR, filename);
  const id = `${ts}-${msg}`;

  const content = `-- Liquibase formatted SQL
-- changeset beynder:${id} context:${ctx}

-- Write your SQL here
`;

  fs.writeFileSync(fullPath, content);

  console.log(chalk.green(`✔ Created migration file:`));
  console.log(chalk.green(`  ${fullPath}`));
  console.log(
    chalk.green("✔ Liquibase includeAll mode will detect this automatically.")
  );
}

// ---------------------------------------------
// COMMAND DEFINITION
// ---------------------------------------------
program
  .name("beynddb")
  .description("Beynd Liquibase migration generator")
  .command("generate")
  .requiredOption("-m, --message <string>", "changeset message")
  .requiredOption("--context <string>", "Liquibase context")
  .action((opts) => generate(opts.message, opts.context));

program.parse(process.argv);
