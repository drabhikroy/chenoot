// Picks the Apple notary credentials for the two notarization hooks.
//
// electron-builder notarizes the signed application on its own whenever it
// finds credentials in the environment, and both hooks here notarize again
// (the application, then each DMG). All three must agree on which
// credentials to use, so this follows electron-builder's own order: an Apple
// ID with an app-specific password first, then an App Store Connect API key,
// then a notarytool profile saved in the Keychain.
//
// The API key is the one meant for GitHub Actions. A password change on the
// Apple ID revokes every app-specific password, which is how a release can
// fail with "Invalid credentials" when nothing in the project changed. An API
// key is not affected by that. APPLE_API_KEY is the path to the .p8 file,
// APPLE_API_KEY_ID its ten character ID, and APPLE_API_ISSUER the issuer ID
// shown above the keys in App Store Connect.
//
// The Keychain profile is the one for a build on this Mac. Save it once with
// `xcrun notarytool store-credentials` and set APPLE_KEYCHAIN_PROFILE to its
// name.
//
// Returns the options @electron/notarize expects, less appPath, or null when
// no complete set is present, so a build without credentials still finishes.

function notaryCredentials(env) {
  const source = env || process.env;

  // An Apple ID set is used only when all three parts are present. A partial
  // set is treated as absent, so a stray APPLE_ID left in a shell does not
  // stop a build that carries an API key.
  if (source.APPLE_ID && source.APPLE_APP_SPECIFIC_PASSWORD && source.APPLE_TEAM_ID) {
    return {
      kind: 'apple-id',
      options: {
        appleId: source.APPLE_ID,
        appleIdPassword: source.APPLE_APP_SPECIFIC_PASSWORD,
        teamId: source.APPLE_TEAM_ID
      }
    };
  }

  if (source.APPLE_API_KEY && source.APPLE_API_KEY_ID && source.APPLE_API_ISSUER) {
    return {
      kind: 'api-key',
      options: {
        appleApiKey: source.APPLE_API_KEY,
        appleApiKeyId: source.APPLE_API_KEY_ID,
        appleApiIssuer: source.APPLE_API_ISSUER
      }
    };
  }

  if (source.APPLE_KEYCHAIN_PROFILE) {
    const options = { keychainProfile: source.APPLE_KEYCHAIN_PROFILE };
    if (source.APPLE_KEYCHAIN) {
      options.keychain = source.APPLE_KEYCHAIN;
    }
    return { kind: 'keychain-profile', options: options };
  }

  return null;
}

// Printed by both hooks when they skip, so the reason reads the same in
// either place.
const MISSING =
  'set APPLE_API_KEY, APPLE_API_KEY_ID, and APPLE_API_ISSUER; or ' +
  'APPLE_KEYCHAIN_PROFILE; or APPLE_ID, APPLE_APP_SPECIFIC_PASSWORD, and ' +
  'APPLE_TEAM_ID.';

module.exports = { notaryCredentials, MISSING };
