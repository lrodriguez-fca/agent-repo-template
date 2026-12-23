import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { SkillValidator } from "../scripts/validate-skills.js";

let root;
let skills;

function writeSkill(directory, content) {
  const path = join(skills, directory);
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, "SKILL.md"), content);
}

function errors() {
  return new SkillValidator(root).validate().join("\n");
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "skills-validation-"));
  skills = join(root, ".github", "skills");
  writeSkill("example", "---\nname: example\ndescription: Use for examples.\n---\n");
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

test("REQ-013 AT-004: valid skill and local references", () => {
  writeFileSync(join(root, "README.md"), "[Skill](.github/skills/example/SKILL.md)\n[Guide][skill]\n[skill]: .github/skills/example/SKILL.md\n");
  assert.equal(errors(), "");
});

test("REQ-013 AT-004: missing frontmatter and missing skill file", () => {
  writeSkill("example", "No metadata\n");
  mkdirSync(join(skills, "missing"));
  assert.match(errors(), /missing or unclosed YAML frontmatter/);
  assert.match(errors(), /missing SKILL\.md/);
});

test("REQ-013 AT-004: invalid or mismatched names and empty description", () => {
  writeSkill("example", "---\nname: INVALID\ndescription: ''\n---\n");
  assert.match(errors(), /lowercase hyphenated identifier/);
  assert.match(errors(), /description must be nonempty/);
  writeSkill("example", "---\nname: different\ndescription: Valid.\n---\n");
  assert.match(errors(), /name must match its directory/);
});

test("REQ-013 AT-004: invalid YAML", () => {
  writeSkill("example", "---\nname: [unclosed\ndescription: Valid.\n---\n");
  assert.match(errors(), /invalid YAML frontmatter/);
});

test("REQ-014 AT-004: duplicate names and frontmatter keys", () => {
  writeSkill("another", "---\nname: example\ndescription: Valid.\n---\n");
  assert.match(errors(), /duplicate skill name/);
  writeSkill("another", "---\nname: another\nname: another\ndescription: Valid.\n---\n");
  assert.match(errors(), /frontmatter contains duplicate keys/);
});

test("REQ-015/016 AT-004: broken local links and removed paths", () => {
  writeFileSync(join(root, "README.md"), "[Missing](missing.md)\n[other]: missing-other.md\n[Label][unknown]\nSee `docs/specs/2.md`.\n");
  assert.match(errors(), /broken local reference: missing\.md/);
  assert.match(errors(), /broken local reference: missing-other\.md/);
  assert.match(errors(), /missing link definition: unknown/);
  assert.match(errors(), /reference to removed app or specification path/);
});

test("REQ-015 AT-004: local anchors", () => {
  writeFileSync(join(root, "README.md"), "# Existing heading\n[Valid](#existing-heading)\n[Top](#)\n[Missing](#missing)\n");
  assert.match(errors(), /broken local anchor: #missing/);
  assert.doesNotMatch(errors(), /broken local anchor: #existing-heading/);
  assert.doesNotMatch(errors(), /broken local anchor: #\n/);
});

test("REQ-015 AT-004: references cannot escape the repository", () => {
  writeFileSync(join(root, "README.md"), "[Outside](../outside.md)\n");
  assert.match(errors(), /local reference escapes repository/);
});

test("REQ-015 AT-004: symlinks cannot escape the repository", () => {
  symlinkSync(tmpdir(), join(root, "outside"));
  writeFileSync(join(root, "README.md"), "[Outside](outside)\n");
  assert.match(errors(), /local reference escapes repository/);
});

test("REQ-013 AT-004: skill files cannot escape the repository", () => {
  const outside = mkdtempSync(join(tmpdir(), "outside-skill-"));
  try {
    const file = join(outside, "SKILL.md");
    writeFileSync(file, "---\nname: example\ndescription: Valid.\n---\n");
    rmSync(join(skills, "example", "SKILL.md"));
    symlinkSync(file, join(skills, "example", "SKILL.md"));
    assert.match(errors(), /skill file escapes repository/);
  } finally {
    rmSync(outside, { recursive: true, force: true });
  }
});

test("REQ-015 AT-004: skill directory symlinks still have their references checked", () => {
  const shared = join(root, "shared");
  mkdirSync(shared);
  writeFileSync(join(shared, "SKILL.md"), "---\nname: example\ndescription: Valid.\n---\n[Missing](missing.md)\n");
  rmSync(join(skills, "example"), { recursive: true });
  symlinkSync(shared, join(skills, "example"));
  assert.match(errors(), /broken local reference: missing\.md/);
});

test("REQ-013 AT-004: invalid repository produces a failing CLI exit", () => {
  writeSkill("example", "No metadata\n");
  const script = fileURLToPath(new URL("../scripts/validate-skills.js", import.meta.url));
  const result = spawnSync(process.execPath, [script, root], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /missing or unclosed YAML frontmatter/);
});
