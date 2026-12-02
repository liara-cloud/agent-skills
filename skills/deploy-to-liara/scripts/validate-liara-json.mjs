#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve(process.argv[2] || 'liara.json');
const platforms = new Set([
  'node', 'laravel', 'php', 'python', 'django', 'flask', 'dotnet',
  'react', 'angular', 'vue', 'static', 'docker', 'next', 'go',
]);

const errors = [];
const warnings = [];

function requireType(value, type, field) {
  if (value !== undefined && typeof value !== type) {
    errors.push(`${field} must be ${type}`);
  }
}

try {
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));

  requireType(config.app, 'string', 'app');
  requireType(config.platform, 'string', 'platform');
  requireType(config.port, 'number', 'port');
  requireType(config['team-id'], 'string', 'team-id');

  if (config.app && !/^[a-z0-9][a-z0-9-]*$/.test(config.app)) {
    errors.push('app must use lowercase letters, numbers, and hyphens');
  }
  if (config.platform && !platforms.has(config.platform)) {
    errors.push(`platform is not recognized: ${config.platform}`);
  }
  if (config.port !== undefined && (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535)) {
    errors.push('port must be an integer from 1 to 65535');
  }

  for (const field of ['args', 'cron', 'disks']) {
    if (config[field] !== undefined && !Array.isArray(config[field])) {
      errors.push(`${field} must be an array`);
    }
  }
  for (const field of ['build', 'healthCheck', 'envs']) {
    if (config[field] !== undefined && (typeof config[field] !== 'object' || Array.isArray(config[field]) || config[field] === null)) {
      errors.push(`${field} must be an object`);
    }
  }

  if (config.envs) {
    const invalidKeys = Object.entries(config.envs)
      .filter(([, value]) => typeof value !== 'string')
      .map(([key]) => key);
    if (invalidKeys.length > 0) {
      errors.push(`envs values must be strings: ${invalidKeys.join(', ')}`);
    }
    warnings.push('liara.json envs replaces the app environment set; keep secrets out of committed files.');
  }

  const output = { valid: errors.length === 0, file, errors, warnings };
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
  if (errors.length > 0) process.exitCode = 1;
} catch (error) {
  process.stderr.write(`Cannot validate ${file}: ${error.message}\n`);
  process.exitCode = 1;
}
