// electron-builder afterSign hook. Runs once per macOS target after signing
// completes, and does nothing at all for Linux or Windows targets.
//
// Notarization only makes sense for a Developer ID signed build. The
// credentials come from notary-credentials.js, which accepts an App Store
// Connect API key, a Keychain profile, or an Apple ID. When none is complete,
// the hook prints why it is skipping and returns, rather than failing a build
// that was never going to be notarized. That keeps dist:linux, dist:win, and
// a local dist:mac run made without credentials on hand working as before.

const { notarize } = require('@electron/notarize');
const { notaryCredentials, MISSING } = require('./notary-credentials');

exports.default = async function notarizeApp(context) {
  const { electronPlatformName, appOutDir } = context;

  if (electronPlatformName !== 'darwin') {
    return;
  }

  const credentials = notaryCredentials();
  if (!credentials) {
    console.log('Skipping notarization: ' + MISSING);
    return;
  }

  const appName = context.packager.appInfo.productFilename;
  const appPath = `${appOutDir}/${appName}.app`;

  console.log(`Notarizing ${appPath} with the ${credentials.kind} credentials`);

  await notarize(Object.assign({ appBundleId: 'com.abhikroy.chenoot', appPath }, credentials.options));

  console.log(`Notarized ${appPath}`);
};
