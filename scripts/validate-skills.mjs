#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '..');
const skillsDirectory = path.join(repositoryRoot, 'skills');
const readmePath = path.join(repositoryRoot, 'README.md');
const errors = [];

function addError(file, message) {
  errors.push({ file: path.relative(repositoryRoot, file) || '.', message });
}

function readFile(file) {
  return fs.readFileSync(file, 'utf8');
}

function listFiles(directory) {
  const files = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git') continue;

    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(entryPath));
      continue;
    }

    if (entry.isFile()) files.push(entryPath);
  }

  return files;
}

function listDirectories(directory) {
  const directories = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === '.git') continue;

    const entryPath = path.join(directory, entry.name);
    directories.push(entryPath, ...listDirectories(entryPath));
  }

  return directories;
}

function readFrontmatter(file, content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    addError(file, 'SKILL.md must start with YAML frontmatter.');
    return null;
  }

  const frontmatter = match[1];
  const name = frontmatter.match(/^name:\s*(.+)$/m)?.[1]?.trim();
  const description = frontmatter.match(/^description:\s*(.+)$/m)?.[1]?.trim();
  const author = frontmatter.match(/^\s{2}author:\s*(.+)$/m)?.[1]?.trim();
  const version = frontmatter.match(/^\s{2}version:\s*["']?([^"'\s]+)["']?\s*$/m)?.[1];
  const compatibility = frontmatter.match(/^\s{2}compatibility:\s*(.+)$/m)?.[1]?.trim();

  return { name, description, author, version, compatibility };
}

function validateFrontmatter(skillDirectory, skillFile, frontmatter) {
  if (!frontmatter) return;

  const directoryName = path.basename(skillDirectory);
  const kebabCase = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  if (!frontmatter.name) {
    addError(skillFile, 'Frontmatter must contain name.');
  } else {
    if (frontmatter.name !== directoryName) {
      addError(skillFile, `Skill name must match its directory: ${directoryName}.`);
    }
    if (!kebabCase.test(frontmatter.name) || frontmatter.name.length > 64) {
      addError(skillFile, 'Skill name must be kebab-case and at most 64 characters.');
    }
  }

  if (!frontmatter.description) {
    addError(skillFile, 'Frontmatter must contain description.');
  } else if (frontmatter.description.length > 1024) {
    addError(skillFile, 'Description must be at most 1024 characters.');
  }

  if (frontmatter.author !== 'liara') {
    addError(skillFile, 'metadata.author must be liara.');
  }
  if (!/^\d+\.\d+\.\d+$/.test(frontmatter.version || '')) {
    addError(skillFile, 'metadata.version must be a semantic version such as 0.1.0.');
  }
  if (!frontmatter.compatibility) {
    addError(skillFile, 'metadata.compatibility must describe runtime requirements.');
  }
}

function validateMarkdownLinks(file, content) {
  const links = content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g);

  for (const match of links) {
    let target = match[1].trim();
    if (!target || target.startsWith('#')) continue;
    if (/^(https?:|mailto:)/i.test(target)) continue;

    if (target.startsWith('<') && target.endsWith('>')) {
      target = target.slice(1, -1);
    }

    target = target.split('#', 1)[0];
    try {
      target = decodeURIComponent(target);
    } catch {
      addError(file, `Markdown link is not valid URI text: ${match[1]}.`);
      continue;
    }

    const resolved = path.resolve(path.dirname(file), target);
    if (!fs.existsSync(resolved)) {
      addError(file, `Local Markdown link does not exist: ${match[1]}.`);
    }
  }
}

function validateContent(file, content) {
  if (file.endsWith('.md')) {
    if (/[\u0600-\u06ff]/u.test(content)) {
      addError(file, 'Repository documentation and examples must be written in English.');
    }

    if (/\b(?:TO[D]O|FIX[M]E)\b/.test(content)) {
      addError(file, 'Remove TODO and FIXME placeholders before merging.');
    }
  }

  const credentialPatterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
    /\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/,
  ];

  if (credentialPatterns.some((pattern) => pattern.test(content))) {
    addError(file, 'Possible real credential or private key detected.');
  }

  if (file.endsWith('.md')) validateMarkdownLinks(file, content);
}

if (!fs.existsSync(skillsDirectory)) {
  addError(skillsDirectory, 'skills directory does not exist.');
}

const skillDirectories = fs.existsSync(skillsDirectory)
  ? fs.readdirSync(skillsDirectory, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(skillsDirectory, entry.name))
      .sort()
  : [];

if (skillDirectories.length === 0) {
  addError(skillsDirectory, 'At least one skill is required.');
}

const skillNames = [];

for (const skillDirectory of skillDirectories) {
  const directoryName = path.basename(skillDirectory);
  const skillFile = path.join(skillDirectory, 'SKILL.md');

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(directoryName)) {
    addError(skillDirectory, 'Skill directory names must use kebab-case.');
  }

  if (!fs.existsSync(skillFile)) {
    addError(skillFile, 'Every skill directory must contain SKILL.md.');
    continue;
  }

  const content = readFile(skillFile);
  const frontmatter = readFrontmatter(skillFile, content);
  validateFrontmatter(skillDirectory, skillFile, frontmatter);
  if (frontmatter?.name) skillNames.push(frontmatter.name);

  const lineCount = content.split(/\r?\n/).length;
  if (lineCount > 500) {
    addError(skillFile, `SKILL.md has ${lineCount} lines; keep it at or below 500.`);
  }
}

const duplicateNames = skillNames.filter((name, index) => skillNames.indexOf(name) !== index);
for (const name of new Set(duplicateNames)) {
  addError(skillsDirectory, `Duplicate skill name: ${name}.`);
}

for (const directory of listDirectories(skillsDirectory)) {
  if (fs.readdirSync(directory).length === 0) {
    addError(directory, 'Empty directories are not allowed.');
  }
}

const repositoryFiles = listFiles(repositoryRoot).filter((file) =>
  ['.md', '.mjs', '.json', '.yml', '.yaml'].includes(path.extname(file)),
);

for (const file of repositoryFiles) {
  validateContent(file, readFile(file));
}

if (!fs.existsSync(readmePath)) {
  addError(readmePath, 'README.md does not exist.');
} else {
  const readme = readFile(readmePath);
  for (const name of skillNames) {
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const row = new RegExp(`^\\|\\s*\\\`${escapedName}\\\`\\s*\\|`, 'm');
    if (!row.test(readme)) {
      addError(readmePath, `README skill table is missing ${name}.`);
    }
  }
}

const result = {
  valid: errors.length === 0,
  skillCount: skillDirectories.length,
  skills: [...new Set(skillNames)].sort(),
  checkedFiles: repositoryFiles.length,
  errors,
};

const output = `${JSON.stringify(result, null, 2)}\n`;
if (errors.length > 0) {
  process.stderr.write(output);
  process.exitCode = 1;
} else {
  process.stdout.write(output);
}
