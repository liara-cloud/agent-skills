import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '..');
const deployScripts = path.join(repositoryRoot, 'skills', 'deploy-to-liara', 'scripts');
const inspectProject = path.join(deployScripts, 'inspect-project.mjs');
const validateLiaraJson = path.join(deployScripts, 'validate-liara-json.mjs');
const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'liara-skills-'));
const tests = [];

function runNode(argumentsList, options = {}) {
  return spawnSync(process.execPath, argumentsList, {
    cwd: repositoryRoot,
    encoding: 'utf8',
    ...options,
  });
}

function record(name, callback) {
  try {
    callback();
    tests.push({ name, passed: true });
  } catch (error) {
    tests.push({ name, passed: false, error: error.message });
  }
}

function listMjsFiles(directory) {
  const files = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;

    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...listMjsFiles(entryPath));
    } else if (entry.isFile() && entry.name.endsWith('.mjs')) {
      files.push(entryPath);
    }
  }

  return files;
}

try {
  record('all JavaScript modules pass syntax checks', () => {
    for (const file of listMjsFiles(repositoryRoot)) {
      const result = runNode(['--check', file]);
      assert.equal(result.status, 0, `${path.relative(repositoryRoot, file)}: ${result.stderr.trim()}`);
    }
  });

  record('inspect-project detects a native Node.js project', () => {
    const project = path.join(temporaryDirectory, 'node-project');
    fs.mkdirSync(project);
    fs.writeFileSync(
      path.join(project, 'package.json'),
      JSON.stringify({
        name: 'example-app',
        scripts: { start: 'node server.js', build: 'node build.js' },
        dependencies: { express: '^4.0.0' },
      }),
    );
    fs.writeFileSync(path.join(project, 'package-lock.json'), '{}');

    const result = runNode([inspectProject, project]);
    assert.equal(result.status, 0, result.stderr);
    const output = JSON.parse(result.stdout);
    assert.equal(output.suggestedPlatform, 'node');
    assert.equal(output.packageManager, 'npm');
    assert.equal(output.package.scripts.start, 'node server.js');
    assert.equal(output.ambiguousPlatform, false);
  });

  function inspectNext(name, packageManager, files) {
    const project = path.join(temporaryDirectory, name);
    fs.mkdirSync(project);
    fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({
      dependencies: { next: '^15.0.0' }, packageManager,
    }));
    for (const file of files) fs.writeFileSync(path.join(project, file), '');
    const result = runNode([inspectProject, project]);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  }

  record('reports a pinned pnpm version and workspace without inferring remote state', () => {
    const result = inspectNext('workspace', 'pnpm@10.29.3+sha512.abc', ['pnpm-lock.yaml', 'pnpm-workspace.yaml']);
    assert.equal(result.packageManager, 'pnpm');
    assert.deepEqual(result.packageManagerEvidence, {
      declared: 'pnpm', version: '10.29.3', lockfiles: ['pnpm-lock.yaml'], pnpmWorkspace: true,
    });
    assert.deepEqual(result.warnings, []);
  });

  record('preserves the declared manager without a lockfile', () => {
    const result = inspectNext('missing-lock', 'pnpm@10.29.3', []);
    assert.equal(result.packageManager, 'pnpm');
    assert.match(result.warnings.join(' '), /No lockfile/);
  });

  record('does not choose a manager when lockfiles disagree', () => {
    const result = inspectNext('mixed', 'pnpm@10.29.3', ['pnpm-lock.yaml', 'yarn.lock']);
    assert.equal(result.packageManager, null);
    assert.match(result.warnings.join(' '), /Conflicting/);
  });

  record('reports a manifest and lockfile disagreement', () => {
    const result = inspectNext('mismatch', 'pnpm@10.29.3', ['package-lock.json']);
    assert.equal(result.packageManager, null);
    assert.match(result.warnings.join(' '), /Conflicting/);
  });

  record('does not guess the pnpm version from a lockfile', () => {
    const result = inspectNext('unpinned', undefined, ['pnpm-lock.yaml']);
    assert.equal(result.packageManager, 'pnpm');
    assert.equal(result.packageManagerEvidence.version, null);
    assert.match(result.warnings.join(' '), /Confirm the pnpm version/);
  });

  record('does not echo unrecognized package manager values', () => {
    const result = inspectNext('bad-manager', 'pnpm@https://example.invalid/private-path', []);
    assert.equal(result.packageManager, null);
    assert.match(result.warnings.join(' '), /exact version/);
    assert.doesNotMatch(JSON.stringify(result), /private-path/);
  });

  record('inspect-project reports ambiguous Docker projects', () => {
    const project = path.join(temporaryDirectory, 'docker-project');
    fs.mkdirSync(project);
    fs.writeFileSync(
      path.join(project, 'package.json'),
      JSON.stringify({ dependencies: { next: '^15.0.0' }, scripts: { start: 'next start' } }),
    );
    fs.writeFileSync(path.join(project, 'Dockerfile'), 'FROM node:20-alpine\n');

    const result = runNode([inspectProject, project]);
    assert.equal(result.status, 0, result.stderr);
    const output = JSON.parse(result.stdout);
    assert.equal(output.nativePlatform, 'next');
    assert.equal(output.hasDockerfile, true);
    assert.equal(output.ambiguousPlatform, true);
    assert.equal(output.warnings.length, 1);
  });

  record('inspect-project rejects unreadable project metadata', () => {
    const project = path.join(temporaryDirectory, 'invalid-project');
    fs.mkdirSync(project);
    fs.writeFileSync(path.join(project, 'package.json'), '{invalid');

    const result = runNode([inspectProject, project]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Cannot read package\.json/);
  });

  record('validate-liara-json accepts a valid configuration', () => {
    const file = path.join(temporaryDirectory, 'valid-liara.json');
    fs.writeFileSync(
      file,
      JSON.stringify({
        app: 'example-app',
        platform: 'node',
        port: 3000,
        envs: { NODE_ENV: 'production' },
      }),
    );

    const result = runNode([validateLiaraJson, file]);
    assert.equal(result.status, 0, result.stderr);
    const output = JSON.parse(result.stdout);
    assert.equal(output.valid, true);
    assert.deepEqual(output.errors, []);
  });

  record('validate-liara-json rejects unsafe field shapes', () => {
    const file = path.join(temporaryDirectory, 'invalid-liara.json');
    fs.writeFileSync(
      file,
      JSON.stringify({
        app: 'Invalid App',
        platform: 'unknown',
        port: 70000,
        envs: { RETRIES: 3 },
      }),
    );

    const result = runNode([validateLiaraJson, file]);
    assert.notEqual(result.status, 0);
    const output = JSON.parse(result.stdout);
    assert.equal(output.valid, false);
    assert.ok(output.errors.length >= 4);
  });

  record('validate-liara-json rejects malformed JSON', () => {
    const file = path.join(temporaryDirectory, 'malformed-liara.json');
    fs.writeFileSync(file, '{invalid');

    const result = runNode([validateLiaraJson, file]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Cannot validate/);
  });
} finally {
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
}

const failedTests = tests.filter((test) => !test.passed);
const output = {
  passed: failedTests.length === 0,
  testCount: tests.length,
  tests,
};

const serialized = `${JSON.stringify(output, null, 2)}\n`;
if (failedTests.length > 0) {
  process.stderr.write(serialized);
  process.exitCode = 1;
} else {
  process.stdout.write(serialized);
}
