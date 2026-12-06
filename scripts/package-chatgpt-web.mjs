import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '..');
const manifestPath = path.join(repositoryRoot, 'packages/chatgpt-web/plugin.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'liara-skills-'));
const packageRoot = path.join(stagingRoot, manifest.name);
const outputDirectory = path.join(repositoryRoot, 'dist');
const outputPath = path.join(
  outputDirectory,
  `${manifest.name}-${manifest.version}.zip`,
);

try {
  fs.mkdirSync(packageRoot, { recursive: true });
  fs.copyFileSync(manifestPath, path.join(packageRoot, 'plugin.json'));
  fs.cpSync(path.join(repositoryRoot, 'skills'), path.join(packageRoot, 'skills'), {
    recursive: true,
  });
  fs.cpSync(path.join(repositoryRoot, 'assets'), path.join(packageRoot, 'assets'), {
    recursive: true,
  });

  fs.mkdirSync(outputDirectory, { recursive: true });
  fs.rmSync(outputPath, { force: true });

  const zip = spawnSync('zip', ['-q', '-r', outputPath, '.'], {
    cwd: packageRoot,
    encoding: 'utf8',
  });

  if (zip.error) {
    throw new Error(`Could not run zip: ${zip.error.message}`);
  }

  if (zip.status !== 0) {
    throw new Error(zip.stderr.trim() || `zip exited with status ${zip.status}`);
  }

  process.stdout.write(`${outputPath}\n`);
} finally {
  fs.rmSync(stagingRoot, { recursive: true, force: true });
}
