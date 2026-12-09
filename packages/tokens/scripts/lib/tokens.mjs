// Loads the token JSON in src/ (a small subset of the W3C Design Tokens format),
// flattens it and resolves {aliases}. Everything else in the build reads from here.
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const SRC = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src");

const ALIAS = /^\{([A-Za-z0-9._-]+\.[A-Za-z0-9._-]+)\}$/;

/** Read every src/*.json and return flat token records, in file order. */
export function loadTokens(srcDir = SRC) {
  const tokens = [];
  const files = readdirSync(srcDir).filter((f) => f.endsWith(".json")).sort();
  for (const f of files) {
    const doc = JSON.parse(readFileSync(join(srcDir, f), "utf8"));
    walk(doc, [], { type: undefined, decision: undefined }, f, tokens);
  }
  const byPath = new Map();
  for (const t of tokens) {
    if (byPath.has(t.path)) throw new Error(`Duplicate token ${t.path} (${t.file} and ${byPath.get(t.path).file})`);
    byPath.set(t.path, t);
  }
  return { list: tokens, byPath };
}

function walk(node, path, inherit, file, out) {
  const type = node.$type ?? inherit.type;
  const decision = node.$extensions?.np?.decision ?? inherit.decision;
  if ("$value" in node) {
    out.push({
      path: path.join("."),
      segments: path,
      type,
      value: node.$value,
      dark: node.$extensions?.np?.dark,
      decision,
      description: node.$description,
      ext: node.$extensions?.np ?? {},
      file,
    });
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$") || typeof v !== "object" || v === null) continue;
    walk(v, [...path, k], { type, decision }, file, out);
  }
}

export function isAlias(v) {
  return typeof v === "string" && ALIAS.test(v);
}
export function aliasTarget(v) {
  return ALIAS.exec(v)[1];
}

/** Resolve a token's value for a mode ("light" | "dark") with every alias replaced by its literal. */
export function resolve(token, mode, byPath, seen = []) {
  const raw = mode === "dark" && token.dark !== undefined ? token.dark : token.value;
  return resolveAny(raw, mode, byPath, [...seen, token.path]);
}

function resolveAny(v, mode, byPath, seen) {
  if (Array.isArray(v)) return v.map((x) => resolveAny(x, mode, byPath, seen));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolveAny(x, mode, byPath, seen)]));
  if (isAlias(v)) {
    const target = aliasTarget(v);
    if (seen.includes(target)) throw new Error(`Alias cycle: ${[...seen, target].join(" -> ")}`);
    const t = byPath.get(target);
    if (!t) throw new Error(`Unknown alias ${v} in ${seen[seen.length - 1]}`);
    return resolve(t, mode, byPath, seen);
  }
  return v;
}

/** Every alias (as a token path) that a raw value points at. */
export function aliasesIn(v) {
  if (Array.isArray(v)) return v.flatMap(aliasesIn);
  if (v && typeof v === "object") return Object.values(v).flatMap(aliasesIn);
  return isAlias(v) ? [aliasTarget(v)] : [];
}

export const ROLE_PREFIX = "color.role.";
export const PRIMITIVE_PREFIX = "color.primitive.";

export function roles(tokens) {
  return tokens.list.filter((t) => t.path.startsWith(ROLE_PREFIX));
}
