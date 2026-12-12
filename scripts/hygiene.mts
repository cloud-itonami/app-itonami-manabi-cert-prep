import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_REPO_ROOT = resolve(import.meta.dirname, "..");

const IGNORED_DIRS = new Set([
  ".git",
  "node_modules",
  "dist",
  ".wrangler",
  ".build",
  "target",
]);

const FORBIDDEN_LOCKFILES = new Set([
  "package-lock.json",
  "yarn.lock",
  "bun.lock",
  "bun.lockb",
]);

const REQUIRED_FILES = [
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  "package.json",
  "osdk/package.json",
  "tauri/package.json",
  "tauri/vendor/PINS.json",
  "osdk/ontology.json",
  "osdk/ontology-metadata.json",
  "osdk/sdk-manifest.json",
  ".github/workflows/verify.yml",
];

function isIgnoredRelativePath(rel: string): boolean {
  const parts = rel.split("/");
  if (parts.some((p) => IGNORED_DIRS.has(p))) return true;
  if (rel.startsWith("osdk/sdk/dist/") || rel === "osdk/sdk/dist") return true;
  if (rel.startsWith("tauri/dist/") || rel === "tauri/dist") return true;
  if (rel.startsWith("tauri/src-tauri/target/") || rel === "tauri/src-tauri/target") return true;
  return false;
}

async function listWorkingFiles(repoRoot: string): Promise<string[]> {
  const out: string[] = [];
  async function walk(relDir: string): Promise<void> {
    const absDir = relDir ? join(repoRoot, relDir) : repoRoot;
    const entries = await readdir(absDir, { withFileTypes: true });
    for (const entry of entries) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (isIgnoredRelativePath(rel)) continue;
      if (entry.isDirectory()) {
        await walk(rel);
      } else if (entry.isFile()) {
        out.push(rel);
      }
    }
  }
  await walk("");
  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function listTrackedFiles(repoRoot: string): string[] | null {
  try {
    const raw = execFileSync("git", ["ls-files", "-z"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return raw
      .split("\0")
      .filter((item) => item.length > 0)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  } catch {
    return null;
  }
}

export interface HygieneReport {
  ok: boolean;
  repoRoot: string;
  scanMode: "git+working" | "working-only";
  trackedBlobs: number;
  workingBlobs: number;
  osdkFileCount: number;
  shFiles: string[];
  mjsFiles: string[];
  badLocks: string[];
  committedSdkDistFiles: string[];
  missingRequiredFiles: string[];
  vendorPinsValid: boolean;
  vendorPinCount: number;
  sdkManifestValid: boolean;
  sdkManifestFileCount: number;
  packageManagers: Record<string, string>;
  nodeEngine: string;
  errors: string[];
}

export async function runHygieneCheck(repoRoot: string = DEFAULT_REPO_ROOT): Promise<HygieneReport> {
  const workingFiles = await listWorkingFiles(repoRoot);
  const tracked = listTrackedFiles(repoRoot);
  const scanMode = tracked ? "git+working" : "working-only";

  const combinedSet = new Set<string>(workingFiles);
  if (tracked) {
    for (const rel of tracked) {
      combinedSet.add(rel);
    }
  }
  const combinedFiles = [...combinedSet].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const shFiles: string[] = [];
  const mjsFiles: string[] = [];
  const badLocks: string[] = [];
  const committedSdkDistFiles: string[] = [];

  for (const rel of combinedFiles) {
    if (rel.startsWith("osdk/sdk/dist/") || rel === "osdk/sdk/dist") {
      if (tracked && tracked.includes(rel)) {
        committedSdkDistFiles.push(rel);
      }
      continue;
    }
    if (isIgnoredRelativePath(rel)) continue;
    if (!existsSync(join(repoRoot, rel))) continue;
    if (rel.endsWith(".sh")) shFiles.push(rel);
    if (rel.endsWith(`.${"m"}js`)) mjsFiles.push(rel);
    const base = rel.split("/").at(-1) ?? rel;
    if (FORBIDDEN_LOCKFILES.has(base)) badLocks.push(rel);
  }

  const missingRequiredFiles: string[] = [];
  for (const req of REQUIRED_FILES) {
    if (!existsSync(join(repoRoot, req))) {
      missingRequiredFiles.push(req);
    }
  }

  // Verify tauri/vendor/PINS.json SHA-256 digests
  let vendorPinsValid = false;
  let vendorPinCount = 0;
  const vendorErrors: string[] = [];
  const pinsPath = join(repoRoot, "tauri", "vendor", "PINS.json");
  if (existsSync(pinsPath)) {
    const pins = JSON.parse(await readFile(pinsPath, "utf8")) as {
      files?: Record<string, string>;
    };
    const entries = Object.entries(pins.files ?? {});
    vendorPinCount = entries.length;
    if (entries.length === 0) {
      vendorErrors.push("tauri/vendor/PINS.json contains zero file entries");
    } else {
      vendorPinsValid = true;
      for (const [name, expectedSha] of entries) {
        const filePath = join(repoRoot, "tauri", "vendor", name);
        if (!existsSync(filePath)) {
          vendorPinsValid = false;
          vendorErrors.push(`Missing vendored file listed in PINS.json: tauri/vendor/${name}`);
          continue;
        }
        const actualSha = createHash("sha256").update(await readFile(filePath)).digest("hex");
        if (actualSha !== expectedSha) {
          vendorPinsValid = false;
          vendorErrors.push(
            `Vendor pin drift for tauri/vendor/${name}: expected ${expectedSha}, got ${actualSha}`,
          );
        }
      }
    }
  } else {
    vendorErrors.push("Missing tauri/vendor/PINS.json");
  }

  // Verify osdk/sdk-manifest.json against osdk/ontology.json, osdk/ontology-metadata.json, and osdk/sdk/**
  let sdkManifestValid = false;
  let sdkManifestFileCount = 0;
  const manifestErrors: string[] = [];
  const manifestPath = join(repoRoot, "osdk", "sdk-manifest.json");
  const ontologyPath = join(repoRoot, "osdk", "ontology.json");
  const metadataPath = join(repoRoot, "osdk", "ontology-metadata.json");
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as {
      ontologySha256?: string;
      ontologyMetadataSha256?: string;
      sdkTreeSha256?: string;
      sdkSha256?: string;
      fileCount?: number;
      files?: Array<{ path: string; sha256: string }>;
    };
    const manifestFiles = Array.isArray(manifest.files) ? manifest.files : [];
    sdkManifestFileCount = manifestFiles.length;
    if (existsSync(ontologyPath) && existsSync(metadataPath) && manifestFiles.length > 0) {
      sdkManifestValid = true;
      const ontologyBytes = await readFile(ontologyPath);
      const metadataBytes = await readFile(metadataPath);
      const actualOntologySha = createHash("sha256").update(ontologyBytes).digest("hex");
      const actualMetadataSha = createHash("sha256").update(metadataBytes).digest("hex");
      if (actualOntologySha !== manifest.ontologySha256) {
        sdkManifestValid = false;
        manifestErrors.push(
          `ontologySha256 drift: expected ${String(manifest.ontologySha256)}, got ${actualOntologySha}`,
        );
      }
      if (actualMetadataSha !== manifest.ontologyMetadataSha256) {
        sdkManifestValid = false;
        manifestErrors.push(
          `ontologyMetadataSha256 drift: expected ${String(manifest.ontologyMetadataSha256)}, got ${actualMetadataSha}`,
        );
      }

      // Check for unexpected extra files under osdk/sdk (excluding dist)
      const actualSdkFiles = workingFiles
        .filter((rel) => rel.startsWith("osdk/sdk/") && !rel.startsWith("osdk/sdk/dist/"))
        .map((rel) => rel.slice("osdk/".length))
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      const expectedSdkPaths = manifestFiles
        .map((f) => f.path)
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      if (
        actualSdkFiles.length !== expectedSdkPaths.length ||
        actualSdkFiles.some((p, i) => p !== expectedSdkPaths[i])
      ) {
        sdkManifestValid = false;
        manifestErrors.push(
          `osdk/sdk file list mismatch: disk has ${actualSdkFiles.length} files, manifest lists ${expectedSdkPaths.length}`,
        );
      }

      const treeHash = createHash("sha256");
      const allEntries: Array<{ path: string; bytes: Buffer }> = [
        { path: "ontology.json", bytes: ontologyBytes },
        { path: "ontology-metadata.json", bytes: metadataBytes },
      ];
      const sortedManifestFiles = [...manifestFiles].sort((a, b) =>
        a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
      );
      for (const entry of sortedManifestFiles) {
        const abs = join(repoRoot, "osdk", entry.path);
        if (!existsSync(abs)) {
          sdkManifestValid = false;
          manifestErrors.push(`Missing SDK file listed in sdk-manifest.json: osdk/${entry.path}`);
          continue;
        }
        const bytes = await readFile(abs);
        const fileSha = createHash("sha256").update(bytes).digest("hex");
        if (fileSha !== entry.sha256) {
          sdkManifestValid = false;
          manifestErrors.push(
            `SDK file drift for osdk/${entry.path}: expected ${entry.sha256}, got ${fileSha}`,
          );
        }
        treeHash.update(`${entry.path}\0${bytes.length}\0`).update(bytes);
        allEntries.push({ path: entry.path, bytes });
      }
      const actualTreeSha = treeHash.digest("hex");
      if (actualTreeSha !== manifest.sdkTreeSha256) {
        sdkManifestValid = false;
        manifestErrors.push(
          `sdkTreeSha256 drift: expected ${String(manifest.sdkTreeSha256)}, got ${actualTreeSha}`,
        );
      }
      allEntries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
      const allHash = createHash("sha256");
      for (const { path, bytes } of allEntries) {
        allHash.update(`${path}\0${bytes.length}\0`).update(bytes);
      }
      const actualAllSha = allHash.digest("hex");
      if (actualAllSha !== manifest.sdkSha256) {
        sdkManifestValid = false;
        manifestErrors.push(
          `sdkSha256 drift: expected ${String(manifest.sdkSha256)}, got ${actualAllSha}`,
        );
      }
    } else {
      sdkManifestValid = false;
      manifestErrors.push("Missing osdk/ontology.json, osdk/ontology-metadata.json, or sdk-manifest files");
    }
  } else {
    manifestErrors.push("Missing osdk/sdk-manifest.json");
  }

  // Verify packageManager across root, osdk, and tauri
  const packageManagers: Record<string, string> = {};
  let nodeEngine = "";
  for (const relPkg of ["package.json", "osdk/package.json", "tauri/package.json"]) {
    const absPkg = join(repoRoot, relPkg);
    if (existsSync(absPkg)) {
      const parsed = JSON.parse(await readFile(absPkg, "utf8")) as {
        packageManager?: string;
        engines?: { node?: string };
      };
      packageManagers[relPkg] = String(parsed.packageManager ?? "");
      if (relPkg === "package.json") {
        nodeEngine = String(parsed.engines?.node ?? "");
      }
    } else {
      packageManagers[relPkg] = "";
    }
  }

  const errors: string[] = [];
  if (shFiles.length > 0) {
    errors.push(`Forbidden .sh files found: ${shFiles.join(", ")}`);
  }
  if (mjsFiles.length > 0) {
    errors.push(`Forbidden .${"m"}js files found: ${mjsFiles.join(", ")}`);
  }
  if (badLocks.length > 0) {
    errors.push(`Forbidden lockfiles found: ${badLocks.join(", ")}`);
  }
  if (committedSdkDistFiles.length > 0) {
    errors.push(`Committed osdk/sdk/dist files found: ${committedSdkDistFiles.join(", ")}`);
  }
  if (missingRequiredFiles.length > 0) {
    errors.push(`Required files missing: ${missingRequiredFiles.join(", ")}`);
  }
  if (!vendorPinsValid) {
    errors.push(...vendorErrors);
  }
  if (!sdkManifestValid) {
    errors.push(...manifestErrors);
  }
  for (const [pkgPath, pm] of Object.entries(packageManagers)) {
    if (pm !== "pnpm@10.17.1") {
      errors.push(`${pkgPath} packageManager must be "pnpm@10.17.1" (got "${pm}")`);
    }
  }
  if (nodeEngine !== ">=22.18 <25") {
    errors.push(`Root package.json engines.node must be ">=22.18 <25" (got "${nodeEngine}")`);
  }

  const osdkFileCount = workingFiles.filter((rel) => rel.startsWith("osdk/")).length;

  return {
    ok: errors.length === 0,
    repoRoot,
    scanMode,
    trackedBlobs: tracked ? tracked.length : 0,
    workingBlobs: workingFiles.length,
    osdkFileCount,
    shFiles,
    mjsFiles,
    badLocks,
    committedSdkDistFiles,
    missingRequiredFiles,
    vendorPinsValid,
    vendorPinCount,
    sdkManifestValid,
    sdkManifestFileCount,
    packageManagers,
    nodeEngine,
    errors,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await runHygieneCheck();
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) {
    process.exit(1);
  }
}
