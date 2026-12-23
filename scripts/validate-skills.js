import {
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
} from "node:fs";
import {
  basename,
  dirname,
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import { fileURLToPath } from "node:url";
import { isMap, isScalar, parseDocument } from "yaml";

const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REMOVED_PATH_PATTERN = /(?<![\w.-])(?:docs\/specs\/|src\/|e2e\/|public\/theme-init\.js|playwright\.config\.ts|vite\.config\.ts|tsconfig\.json|eslint\.config\.js)/;
const ROOT_REFERENCE_PATTERN = /^(?:\.github\/|docs\/|scripts\/|test\/|AGENTS\.md$|README\.md$)/;

function isWithinRoot(root, target) {
  const difference = relative(root, target);
  return difference === "" || (difference !== ".." && !difference.startsWith(`..${sep}`) && !isAbsolute(difference));
}

function fileStat(path) {
  try {
    return statSync(path);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return null;
    throw error;
  }
}

function markdownFiles(directory) {
  if (!fileStat(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith(".md") && fileStat(path)?.isFile() ? [path] : [];
  });
}

export class SkillValidator {
  constructor(root) {
    this.root = realpathSync(root);
    this.errors = [];
  }

  validate() {
    const skillsRoot = join(this.root, ".github", "skills");
    if (!fileStat(skillsRoot)?.isDirectory()) {
      return ["Missing project skills directory: .github/skills"];
    }
    if (!isWithinRoot(this.root, realpathSync(skillsRoot))) {
      return [".github/skills: directory escapes repository"];
    }

    const skillDirectories = readdirSync(skillsRoot, { withFileTypes: true })
      .filter((entry) => fileStat(join(skillsRoot, entry.name))?.isDirectory())
      .map((entry) => join(skillsRoot, entry.name))
      .sort();
    if (skillDirectories.length === 0) this.errors.push("No project skills found");

    const names = new Set();
    for (const directory of skillDirectories) {
      if (!isWithinRoot(this.root, realpathSync(directory))) {
        this.error(directory, "skill directory escapes repository");
        continue;
      }
      const file = join(directory, "SKILL.md");
      if (!fileStat(file)?.isFile()) {
        this.error(directory, "missing SKILL.md");
        continue;
      }

      const metadata = this.readMetadata(file);
      if (metadata === null) continue;

      const { name, description } = metadata;
      if (typeof name !== "string" || name.length > 64 || !NAME_PATTERN.test(name)) {
        this.error(file, "name must be a lowercase hyphenated identifier of at most 64 characters");
      } else {
        if (name !== basename(directory)) this.error(file, "name must match its directory");
        if (names.has(name)) this.error(file, `duplicate skill name ${JSON.stringify(name)}`);
        names.add(name);
      }
      if (typeof description !== "string" || !description.trim() || [...description].length > 1024) {
        this.error(file, "description must be nonempty and at most 1024 characters");
      }
    }

    const documents = new Set([
      ...markdownFiles(skillsRoot),
      ...skillDirectories
        .map((directory) => join(directory, "SKILL.md"))
        .filter((file) => fileStat(file)?.isFile()),
      ...markdownFiles(join(this.root, "docs")),
      ...["README.md", "AGENTS.md", ".github/copilot-instructions.md", ".github/pull_request_template.md"]
        .map((file) => join(this.root, file))
        .filter((file) => fileStat(file)?.isFile()),
    ]);
    for (const file of documents) {
      if (!isWithinRoot(this.root, realpathSync(file))) {
        this.error(file, "document escapes repository");
      } else {
        this.validateReferences(file);
      }
    }
    return this.errors;
  }

  readMetadata(file) {
    if (!isWithinRoot(this.root, realpathSync(file))) {
      this.error(file, "skill file escapes repository");
      return null;
    }
    const match = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!match) {
      this.error(file, "missing or unclosed YAML frontmatter");
      return null;
    }

    const document = parseDocument(match[1], { uniqueKeys: true });
    if (document.errors.length || document.warnings.length) {
      const diagnostic = [...document.errors, ...document.warnings].map((item) => item.message).join("; ");
      const message = diagnostic.includes("Map keys must be unique")
        ? "frontmatter contains duplicate keys"
        : `invalid YAML frontmatter: ${diagnostic}`;
      this.error(file, message);
      return null;
    }
    if (!isMap(document.contents)) {
      this.error(file, "frontmatter must be a YAML mapping");
      return null;
    }
    if (document.contents.items.some(({ key }) => !isScalar(key))) {
      this.error(file, "frontmatter keys must be scalar");
      return null;
    }

    try {
      return document.toJS({ maxAliasCount: 0 });
    } catch (error) {
      this.error(file, `invalid YAML frontmatter: ${error.message}`);
      return null;
    }
  }

  validateReferences(file) {
    const text = readFileSync(file, "utf8");
    const definitions = new Set(
      [...text.matchAll(/^\s{0,3}\[([^\]]+)\]:\s*(?:<[^>]+>|\S+)/gm)]
        .map((match) => match[1].toLowerCase().replace(/\s+/g, " ")),
    );
    text.split(/\n/).forEach((line, index) => {
      const number = index + 1;
      if (REMOVED_PATH_PATTERN.test(line)) {
        this.error(file, `line ${number}: reference to removed app or specification path`);
      }

      const definition = line.match(/^\s{0,3}\[[^\]]+\]:\s*(?:<([^>]+)>|(\S+))/);
      if (definition) this.validateLink(file, number, definition[1] ?? definition[2]);
      for (const match of line.matchAll(/\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+["'][^)]*["'])?\s*\)/g)) {
        this.validateLink(file, number, match[1] ?? match[2]);
      }
      for (const match of line.matchAll(/\[([^\]]+)\]\[([^\]]*)\]/g)) {
        const key = (match[2] || match[1]).toLowerCase().replace(/\s+/g, " ");
        if (!definitions.has(key)) this.error(file, `line ${number}: missing link definition: ${key}`);
      }
      for (const match of line.matchAll(/`([^`\n]+)`/g)) {
        const target = match[1];
        if (ROOT_REFERENCE_PATTERN.test(target) && !/[<>{}*]/.test(target)) {
          this.validateTarget(file, number, target, this.root);
        }
      }
    });
  }

  validateLink(file, number, target) {
    if (target.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(target)) return;

    const [location, fragment] = target.split("#", 2);
    let path;
    let anchor;
    try {
      path = decodeURIComponent(location.split("?", 1)[0]);
      anchor = fragment === undefined ? undefined : decodeURIComponent(fragment);
    } catch {
      this.error(file, `line ${number}: invalid local link encoding: ${target}`);
      return;
    }

    const base = path.startsWith("/") ? this.root : dirname(file);
    const resolved = path ? this.validateTarget(file, number, path.replace(/^\//, ""), base) : file;
    if (!resolved || !anchor || !fileStat(resolved)?.isFile() || extname(resolved).toLowerCase() !== ".md") return;
    if (!this.markdownAnchors(resolved).has(anchor)) this.error(file, `line ${number}: broken local anchor: ${target}`);
  }

  markdownAnchors(file) {
    const counts = new Map();
    const anchors = new Set();
    for (const line of readFileSync(file, "utf8").split(/\n/)) {
      const match = line.match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/);
      if (!match) continue;
      const heading = match[1].toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, "").replace(/ /g, "-");
      const count = counts.get(heading) ?? 0;
      counts.set(heading, count + 1);
      anchors.add(count === 0 ? heading : `${heading}-${count}`);
    }
    return anchors;
  }

  validateTarget(file, number, target, base) {
    const path = resolve(base, target);
    if (!isWithinRoot(this.root, path)) {
      this.error(file, `line ${number}: local reference escapes repository: ${target}`);
      return null;
    }
    if (!fileStat(path)) {
      this.error(file, `line ${number}: broken local reference: ${target}`);
      return null;
    }
    if (!isWithinRoot(this.root, realpathSync(path))) {
      this.error(file, `line ${number}: local reference escapes repository: ${target}`);
      return null;
    }
    return path;
  }

  error(file, message) {
    this.errors.push(`${relative(this.root, file)}: ${message}`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const root = process.argv[2] ?? resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const errors = new SkillValidator(root).validate();
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else {
    console.log("Skill metadata and local references are valid.");
  }
}
