#!/usr/bin/env bash
set -euo pipefail

# Structure checks for every skill and manifest. CI runs this before `claude plugin validate`.
repo_root="$(cd "$(dirname "$0")/.." && pwd)"
plugin="$repo_root/plugins/bull-estate"
skills_root="$plugin/skills"
mcp_url="https://app.bullestate.co/mcp"
fail() { echo "$*" >&2; exit 1; }

skills=()
for dir in "$skills_root"/*/; do skills+=("$(basename "$dir")"); done

for skill in "${skills[@]}"; do
  skill_file="$skills_root/$skill/SKILL.md"
  ui_file="$skills_root/$skill/agents/openai.yaml"
  [[ -f "$skill_file" && -f "$ui_file" ]] || fail "Missing SKILL.md or agents/openai.yaml for $skill."
  [[ "$(sed -n '2s/^name: *//p' "$skill_file")" == "$skill" ]] || fail "Frontmatter name differs from folder: $skill."
  grep -q 'value: "bull-estate"' "$ui_file" && grep -qF "url: \"$mcp_url\"" "$ui_file" ||
    fail "$skill is not connected to the Bull Estate MCP server."
  grep -qF "\$$skill" "$ui_file" || fail "$skill default_prompt must mention \$$skill."
  short="$(sed -n 's/^  short_description: "\(.*\)"$/\1/p' "$ui_file")"
  (( ${#short} >= 25 && ${#short} <= 64 )) || fail "$skill short_description must be 25-64 characters."
  [[ "$skill" == bull-estate ]] || grep -qF "\`$skill\`" "$skills_root/bull-estate/SKILL.md" ||
    fail "The bull-estate router does not route to $skill."
done

# OpenClaw lists skills explicitly; it must match the folders.
listed="$(node -p "require('$plugin/openclaw.plugin.json').skills.map(s => s.replace('skills/', '')).sort().join(' ')")"
[[ "$listed" == "$(printf '%s\n' "${skills[@]}" | sort | xargs)" ]] || fail "openclaw.plugin.json skills differ from skills/."

# The Codex manifest repeats the portable OpenAI listing metadata.
node -e "const a=require('$plugin/plugin.json').extensions['com.openai'].interface, b=require('$plugin/.codex-plugin/plugin.json').interface;
if (JSON.stringify(a)!==JSON.stringify(b)) { console.error('Codex interface differs from plugin.json com.openai interface.'); process.exit(1) }
if ([...a.shortDescription].length>30) { console.error('OpenAI shortDescription exceeds 30 characters.'); process.exit(1) }"

# Every manifest points at the one production server.
urls="$(grep -rhoE 'url"?: "[^"]*mcp[^"]*"' "$plugin" --include='*.json' --include='.mcp.json' --include='*.yaml' | sed -E 's/.*"([^"]+)"$/\1/' | sort -u)"
[[ "$urls" == "$mcp_url" ]] || fail "Unexpected MCP URLs: $urls"

# The Claude directory scanner reads "pass `x`" as the pass password CLI and holds the version.
if grep -rniE 'pass `' "$plugin"; then fail 'Write "set `x`" or "use `x`", never "pass `x`".'; fi

echo "Validated ${#skills[@]} skills and the plugin manifests."
