#!/usr/bin/env node
// Build the OpenAI plugin directory ZIP (ChatGPT + Codex) from the marketplace plugin.
//
// plugins/bull-estate stays the default for Claude, Cursor and Codex-from-git
// installs, on the general /mcp endpoint. The OpenAI package differs only where told:
//   - openai/mcp.json               the ChatGPT surface (/mcp/chatgpt), without in-chat commerce
//   - openai/plugin.openai.json     name, version, description, keywords and extensions.com.openai
//                                   (listing, onboarding skill, review cases, release notes)
//   - skill-variants/openai/        the ChatGPT and Codex notes for every skill, ChatGPT-only or
//                                   replacement skills (skills/<name>/), optional exclude.txt
// The listing icon is the Claude plugin icon. The reviewer demo URL is private:
// OPENAI_DEMO_RECORDING_URL, or local/submission/openai-private.json { "demo_recording_url": "..." }.
//
// Usage: node scripts/build-openai-plugin.mjs [--check] [--public]   (--check validates without zipping)
// Output: local/submission/bull-estate-openai-<version>.zip
// --public builds the copy users download and upload themselves (ChatGPT → Plugins → Add → Upload plugin archive):
// local/submission/bull-estate-chatgpt.zip, named bull-estate instead of the portal ID, without review cases or the demo URL.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(repo, "plugins/bull-estate");
const openaiDir = path.join(repo, "openai");
const variants = path.join(repo, "skill-variants/openai");
const checkOnly = process.argv.includes("--check");
const publicBuild = process.argv.includes("--public");
const CHATGPT_MCP_URL = "https://app.bullestate.co/mcp/chatgpt";

// Files that belong to other platforms and must not ship in the OpenAI package.
const EXCLUDE = new Set([".claude-plugin", ".cursor-plugin", ".codex-plugin", ".mcp.json", "mcp.json", "package.json", ".DS_Store"]);

const errors = [];
const fail = (message) => errors.push(message);
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const chars = (value) => Array.from(value ?? "").length;

const base = readJson(path.join(source, "plugin.json"));
const overlay = readJson(path.join(openaiDir, "plugin.openai.json"));
const mcp = readJson(path.join(openaiDir, "mcp.json"));

const privateFile = path.join(repo, "local/submission/openai-private.json");
const demoUrl = publicBuild ? undefined : process.env.OPENAI_DEMO_RECORDING_URL || (fs.existsSync(privateFile) ? readJson(privateFile).demo_recording_url : undefined);

const manifest = {
  ...base,
  // The portal only accepts an upload whose name is the published plugin's ID: set overlay.name to it once assigned.
  name: overlay.name ?? base.name,
  version: overlay.version,
  description: overlay.description ?? base.description,
  keywords: overlay.keywords ?? base.keywords,
  extensions: { ...base.extensions, "com.openai": structuredClone(overlay.extensions["com.openai"]) },
};
// The portal recognises a root plugin.json only as an Agent Plugins manifest.
manifest.$schema = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const openai = manifest.extensions["com.openai"];
if (demoUrl) openai.review.demo_recording_url = demoUrl;

// ---- Validation against the documented submission limits ----
const httpsUrl = (value) => typeof value === "string" && /^https:\/\/[^\s@]+$/.test(value);
const ui = openai.interface ?? {};

if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? "")) fail("version must be semantic (x.y.z)");
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(manifest.name ?? "") || chars(manifest.name) > 64) fail("name must be lowercase-hyphenated, at most 64 characters");
if (chars(manifest.description) > 4000) fail("description exceeds 4000 characters");
if (!ui.displayName || chars(ui.displayName) > 30) fail("interface.displayName is required, at most 30 characters");
if (!ui.shortDescription || chars(ui.shortDescription) > 30 || /\n/.test(ui.shortDescription)) fail("interface.shortDescription is required, one line, at most 30 characters");
if (!ui.longDescription || chars(ui.longDescription) > 4000) fail("interface.longDescription is required, at most 4000 characters");
if (/\b(free trial|discount|promo(tion)?|\$\d)/i.test(`${ui.shortDescription} ${ui.longDescription}`)) fail("listing text must not advertise pricing, trials, discounts or promotions");
// The dashboard refuses more than 25 keywords, and flags a listing that names another AI assistant, model or platform.
// Blender is 3D software, not AI, and the listing names it on purpose (built-in 3D modelling).
if ((manifest.keywords ?? []).length > 25) fail(`keywords: at most 25 (have ${manifest.keywords.length})`);
const OTHER_AI = /Seedance|Kling|\bWan\b|\bMAGI\b|Seedream|GPT Image|ElevenLabs|Deepdub|Claude|Gemini|Grok|Codex|\bVeo\b|\bSora\b/i;
const translations = openai.publication?.translations ?? {};
const listingText = [manifest.description, ui.displayName, ui.shortDescription, ui.longDescription, ...(ui.capabilities ?? []), ...Object.values(translations).flatMap((t) => [t.subtitle, t.description])];
if (listingText.some((text) => OTHER_AI.test(text ?? ""))) fail("listing name, description, capabilities and translations must not name another AI assistant, model or platform");
if (!ui.developerName || chars(ui.developerName) > 80) fail("interface.developerName is required, at most 80 characters");
if (!ui.category) fail("interface.category is required");
if (!Array.isArray(ui.capabilities) || ui.capabilities.length > 20 || ui.capabilities.some((c) => chars(c) > 120)) fail("interface.capabilities: at most 20 labels of at most 120 characters");
for (const field of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) {
  if (!httpsUrl(ui[field]) || chars(ui[field]) > 1024) fail(`interface.${field} must be an HTTPS URL (required for MCP review)`);
}
const prompts = Array.isArray(ui.defaultPrompt) ? ui.defaultPrompt : [ui.defaultPrompt].filter(Boolean);
if (prompts.length > 3 || new Set(prompts).size !== prompts.length || prompts.some((p) => chars(p) > 128 || p.includes("@"))) fail("defaultPrompt: up to 3 unique prompts, at most 128 characters, no @mentions");
for (const field of ["brandColor", "brandColorDark"]) {
  if (ui[field] !== undefined && !/^#[0-9A-Fa-f]{6}$/.test(ui[field])) fail(`interface.${field} must be #RRGGBB`);
}
if ("screenshots" in ui) fail("interface.screenshots is refused by the dashboard: remove it");

// The one icon: a square PNG of at least 48 px, shipped as ./assets/icon.png.
const iconSource = path.join(source, ".claude-plugin/icon.png");
if (!ui.logo) fail("interface.logo (primary icon) is required for submission");
for (const field of ["composerIcon", "composerIconDark", "logo", "logoDark"].filter((f) => ui[f])) {
  if (ui[field] !== "./assets/icon.png") fail(`interface.${field} must be ./assets/icon.png (the plugin icon)`);
}
const png = fs.readFileSync(iconSource);
const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
if (png.readUInt32BE(12) !== 0x49484452 || width !== height || width < 48 || width > 4096 || png.length > 5 * 1024 * 1024) fail(`icon must be a square PNG, 48-4096 px, at most 5 MiB (got ${width}x${height})`);

// Review: exactly five positive and three negative cases for the initial MCP review.
const cases = openai.review?.test_cases ?? {};
const positive = cases.positive ?? [];
const negative = cases.negative ?? [];
if (positive.length !== 5) fail(`review needs exactly 5 positive test cases (have ${positive.length})`);
if (negative.length !== 3) fail(`review needs exactly 3 negative test cases (have ${negative.length})`);
for (const [kind, list] of [["positive", positive], ["negative", negative]]) {
  list.forEach((c, i) => {
    if (!c.description || !c.prompt) fail(`${kind}[${i}] needs description and prompt`);
    if (kind === "positive" && (!c.tools_triggered || !c.expected_behavior)) fail(`positive[${i}] needs tools_triggered and expected_behavior`);
    if (chars(c.description) > 4000) fail(`${kind}[${i}] description exceeds 4000 characters`);
  });
}
if (typeof openai.review?.commerce !== "boolean") fail("review.commerce must be true or false");
if ("test_credentials" in (openai.review ?? {}) || "reviewer_instructions" in (openai.review ?? {})) fail("credentials and reviewer instructions belong in the dashboard, not the package");
if (!openai.publication?.release_notes) fail("publication.release_notes is required");
for (const [locale, { subtitle, description }] of Object.entries(translations)) {
  if (!subtitle?.trim() || chars(subtitle) > 30 || /[\r\n]/.test(subtitle)) fail(`Invalid localized subtitle for ${locale}`);
  if (!description?.trim() || chars(description) > 4000) fail(`Invalid localized description for ${locale}`);
}

// Exactly one remote MCP server, on the ChatGPT surface.
const servers = Object.entries(mcp.mcpServers ?? {});
if (mcp.$schema !== "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json") fail("openai/mcp.json must use the portable MCP schema");
if (servers.length !== 1) fail("openai/mcp.json must declare exactly one MCP server");
for (const [name, server] of servers) {
  if (name !== "bull-estate" || server.type !== "streamable-http") fail("MCP must keep the bull-estate streamable-http server");
  if (server.url !== CHATGPT_MCP_URL) fail(`MCP URL must be the ChatGPT surface, got ${server.url}`);
}

if (!publicBuild && !openai.review?.demo_recording_url) console.warn("warning: no demo recording URL: set OPENAI_DEMO_RECORDING_URL or local/submission/openai-private.json before submitting for review.");

// ---- Assemble the package ----
const staging = fs.mkdtempSync(path.join(os.tmpdir(), "bull-estate-openai-"));
const packageDir = path.join(staging, "bull-estate");
fs.cpSync(source, packageDir, {
  recursive: true,
  filter: (src) => path.basename(src) !== ".DS_Store" && !(path.dirname(src) === source && EXCLUDE.has(path.basename(src))),
});

// Skills: common ones, minus exclude.txt, with skill-variants/openai/skills/<name> added or replacing.
const skillsDir = path.join(packageDir, "skills");
const excludeFile = path.join(variants, "exclude.txt");
const excluded = fs.existsSync(excludeFile) ? fs.readFileSync(excludeFile, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")) : [];
for (const name of excluded) {
  if (!fs.existsSync(path.join(skillsDir, name))) fail(`exclude.txt names ${name}, which is not a common skill`);
  fs.rmSync(path.join(skillsDir, name), { recursive: true, force: true });
}
const variantSkills = path.join(variants, "skills");
for (const name of fs.existsSync(variantSkills) ? fs.readdirSync(variantSkills).filter((n) => !n.startsWith(".")) : []) {
  fs.rmSync(path.join(skillsDir, name), { recursive: true, force: true });
  fs.cpSync(path.join(variantSkills, name), path.join(skillsDir, name), { recursive: true, filter: (src) => path.basename(src) !== ".DS_Store" });
}

// Every skill gets the ChatGPT and Codex notes, the ChatGPT connect step, and the ChatGPT server in agents/openai.yaml.
const NOTE_FILE = "references/chatgpt-and-codex.md";
const CONNECT = "**Not connected yet?** If no Bull Estate tools (such as `list_models` or `generate_video`) are available, Bull Estate is not connected. Stop and ask the user to connect Bull Estate and sign in where they added it (ChatGPT's apps settings, or the plugin's settings in Codex), then ask again. Do not substitute other tools or describe a result that was not generated.";
const NOTE_LINE = `**In ChatGPT or Codex:** read [the ChatGPT and Codex notes](${NOTE_FILE}) before importing a file or checking a job.`;
const skills = fs.readdirSync(skillsDir).filter((n) => fs.statSync(path.join(skillsDir, n)).isDirectory());
for (const skill of skills) {
  const dir = path.join(skillsDir, skill);
  const file = path.join(dir, "SKILL.md");
  const head = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n---")[0] : "";
  if (!new RegExp(`^---[\\s\\S]*\\bname:\\s*${skill}\\b`).test(head) || !/\bdescription:\s*\S/.test(head)) { fail(`skills/${skill}/SKILL.md needs name: ${skill} and a description`); continue; }
  const text = fs.readFileSync(file, "utf8").replace(/^\*\*Not connected yet\?\*\*.*$/m, CONNECT);
  fs.writeFileSync(file, text.replace(/\n*$/, "\n") + "\n" + NOTE_LINE + "\n");
  fs.mkdirSync(path.join(dir, "references"), { recursive: true });
  fs.copyFileSync(path.join(variants, "chatgpt-and-codex.md"), path.join(dir, NOTE_FILE));
  const yaml = path.join(dir, "agents/openai.yaml");
  if (!fs.existsSync(yaml)) { fail(`skills/${skill}/agents/openai.yaml is missing`); continue; }
  const swapped = fs.readFileSync(yaml, "utf8").replace(/url: "https:\/\/app\.bullestate\.co\/mcp"/, `url: "${CHATGPT_MCP_URL}"`);
  if (!swapped.includes(`url: "${CHATGPT_MCP_URL}"`)) fail(`skills/${skill}/agents/openai.yaml does not name the Bull Estate server`);
  fs.writeFileSync(yaml, swapped);
}
if (openai.onboardingSkill && !fs.existsSync(path.join(packageDir, openai.onboardingSkill))) fail(`onboardingSkill ${openai.onboardingSkill} is not an included skill`);
// The Claude directory scanner reads "pass `x`" as the pass password CLI; keep the OpenAI copy clean too.
for (const entry of fs.readdirSync(packageDir, { recursive: true })) {
  const name = path.basename(entry);
  if (name.endsWith(".app.json") || name === "hooks" || name === "hooks.json") fail(`package must not contain app references or lifecycle hooks: ${entry}`);
  if (name.endsWith(".md") && /pass `/i.test(fs.readFileSync(path.join(packageDir, entry), "utf8"))) fail(`${entry}: write "set \`x\`", never "pass \`x\`"`);
}

// ponytail: a public copy under the portal ID could be taken for an update of the listed plugin; keep it under its own name.
if (publicBuild) { manifest.name = base.name; delete openai.review; }
fs.writeFileSync(path.join(packageDir, "plugin.json"), JSON.stringify(manifest, null, 2) + "\n");
// Portable packages discover root mcp.json automatically; every update must keep the same remote MCP.
fs.writeFileSync(path.join(packageDir, "mcp.json"), JSON.stringify(mcp, null, 2) + "\n");
fs.mkdirSync(path.join(packageDir, "assets"), { recursive: true });
fs.copyFileSync(iconSource, path.join(packageDir, "assets/icon.png"));

if (errors.length) {
  console.error(errors.map((e) => `error: ${e}`).join("\n"));
  fs.rmSync(staging, { recursive: true, force: true });
  process.exit(1);
}

const summary = `${skills.length} skills, ${positive.length}+${negative.length} review cases, ${manifest.keywords.length} keywords`;
if (checkOnly) {
  console.log(`OpenAI package ${manifest.version} is valid (${summary}).`);
} else {
  const outDir = path.join(repo, "local/submission");
  fs.mkdirSync(outDir, { recursive: true });
  const zip = path.join(outDir, publicBuild ? "bull-estate-chatgpt.zip" : `bull-estate-openai-${manifest.version}.zip`);
  fs.rmSync(zip, { force: true });
  // Plugin files at the ZIP root, as the portal expects.
  execFileSync("zip", ["-qrX", zip, "."], { cwd: packageDir });
  console.log(`Built ${path.relative(repo, zip)} (${summary}).`);
}
fs.rmSync(staging, { recursive: true, force: true });
