// Run: node --test scripts/build-openai-plugin.test.mjs
// Builds the OpenAI package in a scratch copy with a ChatGPT-only skill, a replaced skill and an excluded one.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("skill variants add, replace and exclude skills in the OpenAI package", () => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "bull-estate-openai-test-"));
  for (const dir of ["scripts", "plugins", "openai", "skill-variants"]) fs.cpSync(path.join(repo, dir), path.join(copy, dir), { recursive: true });
  const variants = path.join(copy, "skill-variants/openai");
  fs.writeFileSync(path.join(variants, "exclude.txt"), "# Claude only\nproperty-ad\n");
  const skill = (name, body) => {
    fs.mkdirSync(path.join(variants, "skills", name, "agents"), { recursive: true });
    fs.writeFileSync(path.join(variants, "skills", name, "SKILL.md"), `---\nname: ${name}\ndescription: "Test."\n---\n\n${body}\n`);
    fs.copyFileSync(path.join(repo, "plugins/bull-estate/skills/virtual-tour/agents/openai.yaml"), path.join(variants, "skills", name, "agents/openai.yaml"));
  };
  skill("chatgpt-only", "Only in ChatGPT.");
  skill("virtual-tour", "ChatGPT virtual tour.");

  execFileSync("node", [path.join(copy, "scripts/build-openai-plugin.mjs")], { stdio: "pipe" });
  const { version } = JSON.parse(fs.readFileSync(path.join(repo, "openai/plugin.openai.json"), "utf8"));
  const zip = path.join(copy, `local/submission/bull-estate-openai-${version}.zip`);
  const files = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" }).split("\n");
  const read = (entry) => execFileSync("unzip", ["-p", zip, entry], { encoding: "utf8" });

  assert.ok(!files.some((f) => f.startsWith("skills/property-ad/")), "excluded skill is left out");
  assert.match(read("skills/chatgpt-only/SKILL.md"), /Only in ChatGPT\.[\s\S]*In ChatGPT or Codex/);
  assert.match(read("skills/virtual-tour/SKILL.md"), /ChatGPT virtual tour\./, "variant replaces the common skill");
  assert.ok(files.includes("skills/chatgpt-only/references/chatgpt-and-codex.md"));
  assert.match(read("skills/chatgpt-only/agents/openai.yaml"), /url: "https:\/\/app\.bullestate\.co\/mcp\/chatgpt"/);
  assert.ok(!files.some((f) => f.startsWith(".claude-plugin/") || f === ".mcp.json"));

  // The public download: own name, no review cases or demo URL, same ChatGPT server.
  fs.mkdirSync(path.join(copy, "local/submission"), { recursive: true });
  fs.writeFileSync(path.join(copy, "local/submission/openai-private.json"), JSON.stringify({ demo_recording_url: "https://example.com/private-demo" }));
  execFileSync("node", [path.join(copy, "scripts/build-openai-plugin.mjs"), "--public"], { stdio: "pipe" });
  const publicZip = path.join(copy, "local/submission/bull-estate-chatgpt.zip");
  const manifest = JSON.parse(execFileSync("unzip", ["-p", publicZip, "plugin.json"], { encoding: "utf8" }));
  assert.equal(manifest.name, "bull-estate");
  assert.equal(manifest.extensions["com.openai"].review, undefined);
  assert.doesNotMatch(execFileSync("unzip", ["-p", publicZip], { encoding: "latin1" }), /private-demo/);
  assert.match(execFileSync("unzip", ["-p", publicZip, "mcp.json"], { encoding: "utf8" }), /app\.bullestate\.co\/mcp\/chatgpt/);
  fs.rmSync(copy, { recursive: true, force: true });
});
