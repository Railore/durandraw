const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { parseArgs } = require("node:util");

const packagesDir = path.resolve(__dirname, "../packages");

const readManifest = (dir) =>
  JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));

const packPackage = (packageDir, stagingDir, workspaceVersions) => {
  const manifest = readManifest(packageDir);
  if (!manifest.publishConfig?.exports) {
    throw new Error(`${manifest.name} is missing its publish exports`);
  }
  // Bun 1.5 does not apply publishConfig.exports when packing a manifest.
  const { exports, ...publishConfig } = manifest.publishConfig;
  manifest.exports = exports;
  manifest.publishConfig = publishConfig;
  // The staged package lives outside the workspace.
  for (const section of [
    "dependencies",
    "optionalDependencies",
    "devDependencies",
    "peerDependencies",
  ]) {
    for (const [name, range] of Object.entries(manifest[section] ?? {})) {
      if (!range.startsWith("workspace:")) {
        continue;
      }
      const version = workspaceVersions.get(name);
      if (range !== "workspace:*" || !version) {
        throw new Error(`${manifest.name}: cannot resolve ${name}@${range}`);
      }
      manifest[section][name] = version;
    }
  }
  delete manifest.scripts.prepublishOnly;

  for (const entry of [manifest.main, manifest.types]) {
    if (!entry || !fs.existsSync(path.join(packageDir, entry))) {
      throw new Error(`${manifest.name} is missing build output: ${entry}`);
    }
  }
  fs.mkdirSync(stagingDir);
  fs.cpSync(path.join(packageDir, "dist"), path.join(stagingDir, "dist"), {
    recursive: true,
  });
  for (const entry of fs.readdirSync(packageDir, { withFileTypes: true })) {
    if (
      entry.isFile() &&
      /^(readme|licen[cs]e|notice|changes|changelog|copying)(\.|$)/i.test(
        entry.name,
      )
    ) {
      fs.copyFileSync(
        path.join(packageDir, entry.name),
        path.join(stagingDir, entry.name),
      );
    }
  }
  fs.writeFileSync(
    path.join(stagingDir, "package.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  const filename = `${path.basename(packageDir)}.tgz`;
  execFileSync(process.execPath, ["pm", "pack", "--filename", filename], {
    cwd: stagingDir,
    stdio: "inherit",
  });
  return path.join(stagingDir, filename);
};

const publishPackages = (names, tag) => {
  const workspaces = new Map(
    fs
      .readdirSync(packagesDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => {
        const manifest = readManifest(path.join(packagesDir, entry.name));
        return [entry.name, manifest];
      }),
  );
  const workspaceVersions = new Map(
    [...workspaces.values()].map(({ name, version }) => [name, version]),
  );
  const stagingRoot = fs.mkdtempSync(
    path.join(os.tmpdir(), "excalidraw-publish-"),
  );
  try {
    // Validate and create every tarball before publishing any package.
    const tarballs = names.map((name) => {
      const manifest = workspaces.get(name);
      if (!manifest || manifest.private) {
        throw new Error(`Unknown publishable package: ${name}`);
      }
      if (name === "utils") {
        execFileSync(
          process.execPath,
          [path.join(__dirname, "ensure-utils-fonts.js")],
          { stdio: "inherit" },
        );
      }
      const packageDir = path.join(packagesDir, name);
      const tarball = packPackage(
        packageDir,
        path.join(stagingRoot, name),
        workspaceVersions,
      );
      return { manifest, packageDir, tarball };
    });

    for (const { manifest, packageDir, tarball } of tarballs) {
      // Use the workspace's registry configuration, but publish the staged tarball.
      execFileSync(
        process.execPath,
        [
          "publish",
          tarball,
          "--tag",
          tag,
          "--access",
          manifest.publishConfig.access,
        ],
        { cwd: packageDir, stdio: "inherit" },
      );
      console.info(
        `Published ${manifest.name}@${manifest.version} with tag "${tag}".`,
      );
    }
  } finally {
    fs.rmSync(stagingRoot, { recursive: true, force: true });
  }
};

if (require.main === module) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { tag: { type: "string", default: "latest" } },
  });
  if (positionals.length !== 1) {
    console.error(
      "Usage: bun scripts/publish-package.js <package> [--tag=<tag>]",
    );
    process.exit(1);
  }
  publishPackages(positionals, values.tag);
}

module.exports = { publishPackages };
