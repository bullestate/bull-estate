#!/usr/bin/env bash
set -euo pipefail

# Sets one version across every plugin manifest. Usage: bash scripts/version-sync.sh 0.2.0
repo_root="$(cd "$(dirname "$0")/.." && pwd)"
node --input-type=module - "$repo_root" "${1:?usage: version-sync.sh X.Y.Z}" <<'NODE'
import fs from 'node:fs';
import path from 'node:path';
const [repoRoot, version] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) throw new Error('Invalid version');
const manifests = [
  ['plugins/bull-estate/package.json', false],
  ['plugins/bull-estate/.claude-plugin/plugin.json', false],
  ['.claude-plugin/marketplace.json', true],
  ['plugins/bull-estate/openclaw.plugin.json', false],
  ['plugins/bull-estate/plugin.json', false],
  ['plugins/bull-estate/.codex-plugin/plugin.json', false],
  ['.agents/plugins/marketplace.json', true],
  ['plugins/bull-estate/.cursor-plugin/plugin.json', false],
];
for (const [relative, marketplace] of manifests) {
  const file = path.join(repoRoot, relative);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const target = marketplace ? data.plugins.find(plugin => plugin.name === 'bull-estate') : data;
  if (!target) throw new Error('Missing bull-estate entry: ' + relative);
  target.version = version;
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}
console.log(`Synced version ${version} across ${manifests.length} manifests.`);
NODE
