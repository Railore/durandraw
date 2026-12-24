// Bun rewrites workspace versions when packing, but does not apply
// publishConfig.exports. Direct publishing would expose source-only exports.
console.error(
  "\nFrom the repository root, use `bun run release` or `bun scripts/publish-package.js <package>` to publish a staged tarball.\n",
);
process.exit(1);
