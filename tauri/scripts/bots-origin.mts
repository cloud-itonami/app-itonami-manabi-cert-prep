// Shared validation and native-vs-HTML CSP parity helpers for Tauri builds (TAURI-CSP-02).
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

export const OVERRIDE_CONF_REL = ".build/tauri.override.conf.json";

const OVERRIDE_FILENAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}\.override\.conf\.json$/u;

const sha256Hex = (bytes: Buffer | string): string => createHash("sha256").update(bytes).digest("hex");

export const overrideOwnershipMarkerPath = (absPath: string): string => `${absPath}.owned.sha256`;

const isInsideDir = (target: string, dir: string): boolean => {
  const rel = path.relative(dir, target);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
};

export interface ResolveOverrideConfOptions {
  tauriDir: string;
  distDir: string;
  baseConfPath: string;
  rawOverrideConf?: string | null;
}

export interface ResolvedOverrideConfPath {
  absPath: string;
  cliArg: string;
  defaultPath: string;
  buildDir: string;
  isCustom: boolean;
}

function getErrnoCode(err: unknown): string | undefined {
  return err !== null && typeof err === "object" && "code" in err && typeof err.code === "string"
    ? err.code
    : undefined;
}

/**
 * Resolve and validate the native CSP override config path shared by build.mts
 * and tauri-build.mts. Strictly limited to a direct regular file inside
 * `<tauriDir>/.build/` matching `*.override.conf.json`, rejecting symlinks,
 * path escapes, arbitrary JSON files (e.g. package.json), src-tauri/, and dist/.
 */
export function resolveOverrideConfPath({
  tauriDir,
  distDir,
  baseConfPath,
  rawOverrideConf,
}: ResolveOverrideConfOptions): ResolvedOverrideConfPath {
  const rootDir = path.resolve(tauriDir);
  const resolvedDist = path.resolve(distDir);
  const resolvedBaseConf = path.resolve(baseConfPath);
  const buildDir = path.resolve(rootDir, ".build");
  const defaultPath = path.resolve(rootDir, OVERRIDE_CONF_REL);
  const trimmed = String(rawOverrideConf ?? "").trim();
  const absPath = trimmed === "" ? defaultPath : path.resolve(rootDir, trimmed);

  if (path.dirname(absPath) !== buildDir) {
    throw new Error(`TAURI_OVERRIDE_CONF must reside directly inside .build/: ${absPath}`);
  }
  const base = path.basename(absPath);
  if (!OVERRIDE_FILENAME_RE.test(base) || base.includes("..")) {
    throw new Error(`TAURI_OVERRIDE_CONF filename must match <name>.override.conf.json: ${base}`);
  }
  if (absPath === resolvedBaseConf || isInsideDir(absPath, resolvedDist)) {
    throw new Error(`TAURI_OVERRIDE_CONF must not target tauri.conf.json or dist/: ${absPath}`);
  }

  // Reject symlinked .build directory or symlink/non-regular target file.
  try {
    const buildStat = lstatSync(buildDir);
    if (buildStat.isSymbolicLink() || !buildStat.isDirectory()) {
      throw new Error(`TAURI_OVERRIDE_CONF parent .build must be a real directory: ${buildDir}`);
    }
    const realRoot = realpathSync(rootDir);
    const realBuild = realpathSync(buildDir);
    if (realBuild !== path.join(realRoot, ".build")) {
      throw new Error(`TAURI_OVERRIDE_CONF .build escapes tauri root: ${realBuild}`);
    }
  } catch (err) {
    if (getErrnoCode(err) !== "ENOENT") throw err;
  }

  try {
    const fileStat = lstatSync(absPath);
    if (fileStat.isSymbolicLink() || !fileStat.isFile()) {
      throw new Error(`TAURI_OVERRIDE_CONF target must not be a symlink or non-regular file: ${absPath}`);
    }
  } catch (err) {
    if (getErrnoCode(err) !== "ENOENT") throw err;
  }

  const cliArg = path.posix.join(".build", base);
  return { absPath, cliArg, defaultPath, buildDir, isCustom: absPath !== defaultPath };
}

/**
 * Validate override config JSON shape ONLY (never sufficient by itself to prove
 * build ownership; ownership requires a matching .owned.sha256 sidecar).
 */
export function isOverrideConfShape(value: unknown): value is { app: { security: { csp: string } } } {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const rec = value as Record<string, unknown>;
  const topKeys = Object.keys(rec);
  if (topKeys.length !== 1 || topKeys[0] !== "app") return false;
  const app = rec.app;
  if (app === null || typeof app !== "object" || Array.isArray(app)) return false;
  const appRec = app as Record<string, unknown>;
  const appKeys = Object.keys(appRec);
  if (appKeys.length !== 1 || appKeys[0] !== "security") return false;
  const sec = appRec.security;
  if (sec === null || typeof sec !== "object" || Array.isArray(sec)) return false;
  const secRec = sec as Record<string, unknown>;
  const secKeys = Object.keys(secRec);
  if (secKeys.length !== 1 || secKeys[0] !== "csp") return false;
  return typeof secRec.csp === "string" && secRec.csp.trim() !== "";
}

function assertMarkerNotSymlink(markerPath: string): boolean {
  let mst;
  try {
    mst = lstatSync(markerPath);
  } catch (err) {
    if (getErrnoCode(err) === "ENOENT") return false;
    throw err;
  }
  if (mst.isSymbolicLink() || !mst.isFile()) {
    throw new Error(`refusing to trust symlink or non-regular ownership marker: ${markerPath}`);
  }
  return true;
}

/**
 * Ownership check before overwriting or removing an existing override config.
 * Ownership is NEVER inferred from JSON shape alone: an existing file MUST be a
 * regular non-symlink file, carry valid override config shape, AND match the
 * SHA-256 digest recorded in its build-owned `<file>.owned.sha256` sidecar.
 * Returns false if the file does not exist; returns true if build-owned;
 * otherwise throws fail-closed without modifying or deleting any file.
 */
export function assertOwnedOverrideConfFile(absPath: string): boolean {
  const markerPath = overrideOwnershipMarkerPath(absPath);
  let st;
  try {
    st = lstatSync(absPath);
  } catch (err) {
    if (getErrnoCode(err) === "ENOENT") {
      if (assertMarkerNotSymlink(markerPath)) {
        throw new Error(`refusing to overwrite or remove orphan ownership marker without matching override config: ${markerPath}`);
      }
      return false;
    }
    throw err;
  }
  if (st.isSymbolicLink() || !st.isFile()) {
    throw new Error(`refusing to modify symlink or non-regular override config: ${absPath}`);
  }
  const rawBytes = readFileSync(absPath);
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBytes.toString("utf8"));
  } catch {
    throw new Error(`refusing to overwrite or remove non-JSON override config: ${absPath}`);
  }
  if (!isOverrideConfShape(parsed)) {
    throw new Error(`refusing to overwrite or remove unowned override config: ${absPath}`);
  }
  if (!assertMarkerNotSymlink(markerPath)) {
    throw new Error(`refusing to overwrite or remove unowned override config (missing build ownership marker): ${absPath}`);
  }
  const recorded = readFileSync(markerPath, "utf8").trim();
  const actual = sha256Hex(rawBytes);
  if (!/^[0-9a-f]{64}$/u.test(recorded) || recorded !== actual) {
    throw new Error(`refusing to overwrite or remove unowned override config (ownership digest mismatch): ${absPath}`);
  }
  return true;
}

/**
 * Write a build-owned override config and its `.owned.sha256` sidecar after
 * verifying that either neither file exists or both exist as a valid owned pair.
 */
export function writeOwnedOverrideConf(absPath: string, csp: string): void {
  assertOwnedOverrideConfFile(absPath);
  const markerPath = overrideOwnershipMarkerPath(absPath);
  const content = JSON.stringify({ app: { security: { csp } } }, null, 2) + "\n";
  const digest = sha256Hex(Buffer.from(content, "utf8"));
  mkdirSync(path.dirname(absPath), { recursive: true });
  writeFileSync(absPath, content);
  writeFileSync(markerPath, `${digest}\n`);
}

/**
 * Remove a build-owned override config and its `.owned.sha256` sidecar after
 * verifying ownership. Fails closed without deleting any unowned or orphan file.
 */
export function removeOwnedOverrideConf(absPath: string): void {
  const existed = assertOwnedOverrideConfFile(absPath);
  if (!existed) return;
  rmSync(absPath, { force: true });
  rmSync(overrideOwnershipMarkerPath(absPath), { force: true });
}

const LOOPBACK_ORIGIN_RE = /^https:\/\/(127\.0\.0\.1|10\.0\.2\.2):([1-9]\d{0,4})$/u;

/**
 * Validate MANABI_BOTS_ORIGIN build-time override (dev/local stub only).
 * Returns null when unset/empty; throws Error on any disallowed origin.
 */
export function validateBotsOriginOverride(
  raw: string | null | undefined,
  { allowEmulatorHost = false }: { allowEmulatorHost?: boolean } = {},
): string | null {
  const trimmed = String(raw ?? "").trim();
  if (trimmed === "") return null;
  if (trimmed.includes("@") || trimmed.includes("?") || trimmed.includes("#") || trimmed.includes("\\")) {
    throw new Error(`MANABI_BOTS_ORIGIN must be a bare https loopback origin without userinfo/path/query: ${trimmed}`);
  }
  const m = LOOPBACK_ORIGIN_RE.exec(trimmed);
  if (!m) {
    throw new Error(`MANABI_BOTS_ORIGIN must be https://127.0.0.1:<port>${allowEmulatorHost ? " or https://10.0.2.2:<port>" : ""}: ${trimmed}`);
  }
  const [, host, portStr] = m;
  if (host === "10.0.2.2" && !allowEmulatorHost) {
    throw new Error("MANABI_BOTS_ORIGIN=https://10.0.2.2:<port> requires MANABI_BOTS_ALLOW_EMULATOR_HOST=1");
  }
  const port = Number(portStr);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535 || port === 443) {
    throw new Error(`MANABI_BOTS_ORIGIN has invalid or default port: ${trimmed}`);
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`MANABI_BOTS_ORIGIN is not a valid URL: ${trimmed}`);
  }
  if (
    parsed.protocol !== "https:"
    || parsed.hostname !== host
    || parsed.port !== portStr
    || parsed.username !== ""
    || parsed.password !== ""
    || parsed.pathname !== "/"
    || parsed.search !== ""
    || parsed.hash !== ""
    || parsed.origin !== trimmed
  ) {
    throw new Error(`MANABI_BOTS_ORIGIN must be a canonical https loopback origin: ${trimmed}`);
  }
  return parsed.origin;
}

export function parseCspDirectives(csp: unknown): Record<string, string> | null {
  if (typeof csp !== "string" || csp.trim() === "") return null;
  const map: Record<string, string> = {};
  for (const part of csp.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const i = trimmed.indexOf(" ");
    const name = (i < 0 ? trimmed : trimmed.slice(0, i)).toLowerCase();
    const value = i < 0 ? "" : trimmed.slice(i + 1).trim();
    if (Object.hasOwn(map, name)) return null;
    map[name] = value;
  }
  return map;
}

/**
 * Derive the native Tauri HTTP-header CSP from the generated HTML <meta> CSP,
 * adding frame-ancestors 'none' (which <meta> CSP ignores per CSP3).
 */
export function buildNativeCspFromMeta(metaCsp: string): string {
  const parts = metaCsp.split(";").map((part) => part.trim()).filter(Boolean);
  const out: string[] = [];
  let inserted = false;
  for (const part of parts) {
    out.push(part);
    if (part === "frame-src 'none'") {
      out.push("frame-ancestors 'none'");
      inserted = true;
    }
  }
  if (!inserted) out.push("frame-ancestors 'none'");
  return out.join("; ");
}

const CORE_PARITY_DIRECTIVES = [
  "default-src",
  "script-src",
  "img-src",
  "font-src",
  "connect-src",
  "object-src",
  "frame-src",
  "base-uri",
  "form-action",
] as const;

export interface NativeCspParityOptions {
  nativeCsp: string | null | undefined;
  metaCsp: string | null | undefined;
  expectedConnectSrc: string;
  strictStyleMatch?: boolean;
}

/**
 * Assert 100% parity between the effective native Tauri CSP and the HTML <meta> CSP
 * plus the descriptor-derived connect-src directive. Returns an array of error strings.
 */
export function nativeCspParityProblems({
  nativeCsp,
  metaCsp,
  expectedConnectSrc,
  strictStyleMatch = false,
}: NativeCspParityOptions): string[] {
  const problems: string[] = [];
  const nativeMap = parseCspDirectives(nativeCsp);
  if (!nativeMap) return ["native app.security.csp must be a non-empty valid CSP string"];
  const metaMap = parseCspDirectives(metaCsp);
  if (!metaMap) return ["HTML meta CSP must be a non-empty valid CSP string"];
  const expectedConnectValue = expectedConnectSrc.replace(/^connect-src\s+/u, "");
  if (metaMap["connect-src"] !== expectedConnectValue) {
    problems.push(`HTML meta connect-src (${metaMap["connect-src"] ?? "missing"}) disagrees with descriptor (${expectedConnectValue})`);
  }
  if (nativeMap["connect-src"] !== expectedConnectValue) {
    problems.push(`native connect-src (${nativeMap["connect-src"] ?? "missing"}) disagrees with descriptor (${expectedConnectValue})`);
  }
  for (const directive of CORE_PARITY_DIRECTIVES) {
    if (nativeMap[directive] !== metaMap[directive]) {
      problems.push(`native ${directive} (${nativeMap[directive] ?? "missing"}) !== HTML meta ${directive} (${metaMap[directive] ?? "missing"})`);
    }
  }
  if (nativeMap["frame-ancestors"] !== "'none'") {
    problems.push(`native frame-ancestors (${nativeMap["frame-ancestors"] ?? "missing"}) must be 'none'`);
  }
  if (strictStyleMatch) {
    if (nativeMap["style-src"] !== metaMap["style-src"]) {
      problems.push(`native style-src (${nativeMap["style-src"] ?? "missing"}) !== HTML meta style-src (${metaMap["style-src"] ?? "missing"})`);
    }
    if ((nativeMap["style-src-attr"] ?? "") !== (metaMap["style-src-attr"] ?? "")) {
      problems.push(`native style-src-attr (${nativeMap["style-src-attr"] ?? "missing"}) !== HTML meta style-src-attr (${metaMap["style-src-attr"] ?? "missing"})`);
    }
  } else if (!nativeMap["style-src"] || !nativeMap["style-src"].startsWith("'self'") || nativeMap["style-src"].includes("'unsafe-inline'")) {
    problems.push(`native style-src (${nativeMap["style-src"] ?? "missing"}) must start with 'self' without 'unsafe-inline'`);
  }
  return problems;
}
