#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.');

function exists(name) {
  return fs.existsSync(path.join(root, name));
}

function readJson(name) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
  } catch (error) {
    throw new Error(`Cannot read ${name}: ${error.message}`);
  }
}

function readText(name) {
  return fs.readFileSync(path.join(root, name), 'utf8');
}

function inspectPackageManager(raw, warnings) {
  const locks = [
    ['pnpm-lock.yaml', 'pnpm'],
    ['yarn.lock', 'yarn'],
    ['bun.lockb', 'bun'],
    ['bun.lock', 'bun'],
    ['package-lock.json', 'npm'],
    ['npm-shrinkwrap.json', 'npm'],
  ].filter(([file]) => exists(file));
  const managers = new Set(locks.map(([, manager]) => manager));
  // Do not echo arbitrary URLs, credentials or commands from project metadata.
  const match = typeof raw === 'string'
    ? /^(npm|pnpm|yarn|bun)@(\d+\.\d+\.\d+(?:-[\w.-]+)?)(?:\+[\w.-]+)?$/.exec(raw)
    : null;
  const declared = match?.[1] ?? null;
  const workspace = exists('pnpm-workspace.yaml');
  if (raw != null && !match) {
    warnings.push('Check package.json packageManager manually. Expected a supported manager and an exact version.');
  }
  const conflict = managers.size > 1 || (declared && managers.size > 0 && !managers.has(declared));
  if (conflict) {
    warnings.push('Conflicting package manager evidence. Confirm the intended manager and project root before deploying. Keep existing lockfiles.');
  } else if (declared && !locks.length) {
    warnings.push('No lockfile found here. Check the workspace root and deployment context before installing dependencies.');
  }
  if (managers.has('pnpm') && !declared && raw == null) {
    warnings.push('Confirm the pnpm version used in development. A lockfile alone does not identify the exact version.');
  }
  return {
    packageManager: conflict ? null : declared || locks[0]?.[1] || null,
    packageManagerEvidence: {
      declared,
      version: match?.[2] ?? null,
      lockfiles: locks.map(([file]) => file),
      pnpmWorkspace: workspace,
    },
  };
}

function containsFile(directory, predicate, depth = 0) {
  if (depth > 5) return false;
  const entries = fs.readdirSync(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isFile() && predicate(entry.name)) return true;
    if (!entry.isDirectory()) continue;
    if (['.git', 'node_modules', 'vendor', '.venv', 'dist', 'build'].includes(entry.name)) continue;
    if (containsFile(path.join(directory, entry.name), predicate, depth + 1)) return true;
  }

  return false;
}

function detectNativePlatform(pkg) {
  if (containsFile(root, (name) => name.endsWith('.csproj'))) return 'dotnet';

  if (pkg) {
    const dependencies = { ...pkg.devDependencies, ...pkg.dependencies };
    if (dependencies.next) return 'next';
    if (dependencies['@angular/core']) return 'angular';
    if (dependencies.vue) return 'vue';
    if (dependencies.react || dependencies.preact) return 'react';
    return 'node';
  }

  if (exists('composer.json')) {
    const composer = readJson('composer.json');
    const dependencies = composer.require || {};
    if (dependencies['laravel/framework'] || dependencies['laravel/lumen-framework']) {
      return 'laravel';
    }
    return 'php';
  }

  if (exists('index.php')) return 'php';
  if (exists('go.mod')) return 'go';
  if (exists('requirements.txt')) {
    const requirements = readText('requirements.txt').toLowerCase();
    if (requirements.includes('django')) return 'django';
    if (requirements.includes('flask')) return 'flask';
    return 'python';
  }
  if (exists('Pipfile')) {
    const pipfile = readText('Pipfile').toLowerCase();
    if (pipfile.includes('django')) return 'django';
    if (pipfile.includes('flask')) return 'flask';
    return 'python';
  }
  if (exists('pyproject.toml')) return 'python';
  if (exists('wp-content')) return 'wordpress';
  return null;
}

function inspectPackage(pkg) {
  if (!pkg) return null;
  return {
    name: pkg.name || null,
    engines: pkg.engines || null,
    scripts: {
      build: pkg.scripts?.build || null,
      start: pkg.scripts?.start || null,
    },
  };
}

function inspectLiaraJson() {
  if (!exists('liara.json')) return null;
  const config = readJson('liara.json');
  return {
    app: config.app || null,
    platform: config.platform || null,
    port: config.port ?? null,
    teamId: config['team-id'] || null,
    environmentKeys: Object.keys(config.envs || {}).sort(),
    diskCount: Array.isArray(config.disks) ? config.disks.length : 0,
    hasBuildConfig: Boolean(config.build),
    hasHealthCheck: Boolean(config.healthCheck),
  };
}

try {
  if (!fs.statSync(root).isDirectory()) throw new Error('Project path is not a directory');

  const pkg = exists('package.json') ? readJson('package.json') : null;
  const nativePlatform = detectNativePlatform(pkg);
  const hasDockerfile = exists('Dockerfile');
  const warnings = [];

  if (nativePlatform && hasDockerfile) {
    warnings.push(`Both Dockerfile and ${nativePlatform} platform evidence exist; ask the user which platform to deploy.`);
  }

  const packageInfo = inspectPackage(pkg);
  if (nativePlatform === 'node' && !packageInfo?.scripts.start) {
    warnings.push('Native Node.js deployment needs a package.json start script.');
  }

  const result = {
    projectPath: root,
    suggestedPlatform: hasDockerfile && !nativePlatform ? 'docker' : nativePlatform || (hasDockerfile ? 'docker' : 'static'),
    ambiguousPlatform: Boolean(nativePlatform && hasDockerfile),
    nativePlatform,
    hasDockerfile,
    ...inspectPackageManager(pkg?.packageManager, warnings),
    package: packageInfo,
    liara: inspectLiaraJson(),
    files: {
      gitignore: exists('.gitignore'),
      dockerignore: exists('.dockerignore'),
      liaraignore: exists('.liaraignore'),
      liaraJson: exists('liara.json'),
    },
    warnings,
  };

  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
