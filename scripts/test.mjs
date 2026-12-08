// Runs the test script of every workspace package in topological dependency order.
// The package graph is derived dynamically from packages/*/package.json.
import { spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packagesDir = join(repoRoot, 'packages');

const packageDirs = (await readdir(packagesDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const manifests = new Map();
for (const dir of packageDirs) {
  const manifest = JSON.parse(await readFile(join(packagesDir, dir, 'package.json'), 'utf8'));
  manifests.set(dir, manifest);
}

const dirByName = new Map();
for (const [dir, manifest] of manifests) {
  dirByName.set(manifest.name, dir);
}

// Kahn's algorithm over workspace:* dependency edges.
const dependencies = new Map();
for (const [dir, manifest] of manifests) {
  const edges = new Set();
  for (const field of [
    'dependencies',
    'devDependencies',
    'optionalDependencies',
    'peerDependencies',
  ]) {
    for (const [dependency, range] of Object.entries(manifest[field] ?? {})) {
      if (range !== 'workspace:*') continue;
      const dependencyDir = dirByName.get(dependency);
      if (!dependencyDir) {
        console.error(`TESTS FAILED: ${dir} depends on unknown workspace package ${dependency}.`);
        process.exit(1);
      }
      edges.add(dependencyDir);
    }
  }
  dependencies.set(dir, edges);
}

const ordered = [];
const remaining = new Set(packageDirs);
while (remaining.size > 0) {
  const ready = [...remaining]
    .filter((dir) => [...dependencies.get(dir)].every((dependency) => !remaining.has(dependency)))
    .sort();
  if (ready.length === 0) {
    console.error(`TESTS FAILED: dependency cycle among ${[...remaining].sort().join(', ')}.`);
    process.exit(1);
  }
  for (const dir of ready) {
    ordered.push(dir);
    remaining.delete(dir);
  }
}

let tested = 0;
for (const dir of ordered) {
  const manifest = manifests.get(dir);
  if (!manifest.scripts?.test) continue;
  process.stdout.write(`\n-> test ${manifest.name}\n`);
  const args = /\bvitest\b/.test(manifest.scripts.test)
    ? ['run', 'test', '--testTimeout=30000']
    : ['run', 'test'];
  const result = spawnSync('bun', args, {
    cwd: join(packagesDir, dir),
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    console.error(`TESTS FAILED: ${manifest.name} (exit ${result.status})`);
    process.exit(result.status ?? 1);
  }
  tested += 1;
}

console.log(`TESTS OK: ${tested} packages.`);
