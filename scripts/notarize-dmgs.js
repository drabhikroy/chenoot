// electron-builder afterAllArtifactBuild hook. Runs once, after every
// target (dmg, zip) for every architecture has already been built.
//
// notarize.js (the afterSign hook) notarizes and staples the signed .app
// itself, which is what @electron/notarize's appPath argument points at
// there. electron-builder wraps that already-notarized app into a DMG
// afterward, as a separate step that hook never sees, so the DMG file
// itself carries no notarization record of its own and stapler finds
// nothing to attach. Submitting each DMG here, once every artifact exists,
// gives it one too. The zip targets need nothing further: they are built
// from the same already-stapled .app, so its ticket travels with them.

const { notarize } = require('@electron/notarize');
const { execFileSync } = require('node:child_process');
const { notaryCredentials, MISSING } = require('./notary-credentials');

// electron-builder hands this hook a build result object, not a list. The
// paths of everything it built are in its artifactPaths field, alongside the
// output folder, the targets, and the configuration. Reading the object as a
// list fails only after both architectures have been signed and notarized,
// about ten minutes into the build, so the shape is checked by a test.
function dmgPathsFrom(buildResult) {
  const paths = (buildResult && buildResult.artifactPaths) || [];
  return paths.filter(function (artifactPath) {
    return artifactPath.endsWith('.dmg');
  });
}

exports.dmgPathsFrom = dmgPathsFrom;

exports.default = async function afterAllArtifactBuild(buildResult) {
  const credentials = notaryCredentials();
  if (!credentials) {
    console.log('Skipping DMG notarization: ' + MISSING);
    return [];
  }

  const dmgPaths = dmgPathsFrom(buildResult);

  for (const dmgPath of dmgPaths) {
    console.log(`Notarizing ${dmgPath}`);
    await notarize(Object.assign({ appBundleId: 'com.abhikroy.chenoot', appPath: dmgPath }, credentials.options));
    console.log(`Notarized ${dmgPath}`);

    execFileSync('xcrun', ['stapler', 'staple', dmgPath]);
    console.log(`Stapled ${dmgPath}`);
  }

  return [];
};
