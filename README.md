
# Chenoot

[![License](https://img.shields.io/badge/license-PolyForm%20Noncommercial%201.0.0-blue)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgray)](#requirements)
![Apple Silicon](https://img.shields.io/badge/Apple%20Silicon-arm64-black?logo=apple&logoColor=white)
![Intel](https://img.shields.io/badge/Intel-x86__64-black?logo=apple&logoColor=white)
[![Release](https://img.shields.io/github/v/release/drabhikroy/chenoot)](https://github.com/drabhikroy/chenoot/releases)

Chenoot is a desktop application for creating draft survey instruments with local machine learning. It is intended for questionnaires that measure constructs such as attitudes, beliefs, behaviors, and other concepts.

To begin, describe what you want to measure, who will complete the survey, how the results will be used, and approximately how long the instrument should be. The application then breaks the construct into dimensions, develops a larger pool of candidate items, reviews each item against a fixed rubric, and revises items when needed. It also removes near-duplicates, selects an appropriate response scale, assembles the remaining items into a draft instrument, and keeps a record of the decisions made along the way.

![The Chenoot landing screen in dark mode. Below the introduction, a worked
example shows a plain request on the left, the question Chenoot produced
from it, and the five response format decisions recorded for that
question.](docs/images/landing-dark.png)

By default, Chenoot runs on your computer with a local language model through Ollama.
Your survey content stays on your computer, and you do not need an account or
API key. An internet connection is needed to download Ollama and your models.
After they are installed, the local workflow can run without an internet
connection. Chenoot also has an optional remote API mode. When
you choose that mode, survey content is sent to the provider you select. More
detail appears in [Remote API mode](#remote-api-mode).

## What it does

Chenoot includes the full survey-development pipeline, the process that runs the
steps in order, the audit trail, the local Ollama connection, and the input,
pipeline, results, and settings screens.

Completed instruments can be exported to Word, PDF, JSON, CSV, and plain text.

### Word export

The Word export is designed for sharing the instrument with someone who did not
run the pipeline. It places the instrument in reading order and adds the audit
trail as an appendix on a new page.

Reverse-keyed items are marked. The document also states when administration
order differs from reading order.

### PDF export

The PDF is created from the results view that you see on screen rather than from
a separately written document layout. Before the PDF is created, Chenoot opens
the audit panel so the file contains the complete audit trail instead of a
picture of a closed panel.

## What it does not do

The points below describe limits to keep in mind when using Chenoot.

- **The pipeline was developed and tested primarily with `llama3.1:8b`.** Models
  of a similar size can work, but the prompts have not been compared
  systematically across many models. The model you choose can change the quality
  of the items it produces.
- **Chenoot does not validate an instrument by generating it.** The pipeline
  produces a draft that still needs testing with respondents. Reliability and
  factor structure depend on data collected from people, so piloting remains
  necessary.
- **Semantic differential scales are documented but not offered as a response
  format.** They require a separate bipolar adjective pair for each item rather
  than one shared set of response labels.

## Requirements

For the current release:

- macOS 12 Monterey or later, Windows 10 or later, or a Linux distribution with
  FUSE available for running AppImages
- 64-bit Intel or AMD processors on Windows and Linux, Apple Silicon or Intel
  on macOS

Local use requires Ollama and downloaded models. If you already run Ollama,
Chenoot finds it and lists the models you have pulled. If you do not, you can
install both from inside Chenoot during setup. An internet connection is needed
for any Ollama and model downloads. After that, the local workflow can run
without an internet connection.

To build Chenoot from source, you also need Node.js 22.12.0 or later.

## Install

Chenoot is available for macOS, Windows, and Linux.

### macOS

1. Download the version that matches your Mac:
   - **Apple Silicon (ARM64, M1/M2/M3/M4)**:
     [Chenoot-arm64.dmg](https://github.com/drabhikroy/chenoot/releases/latest/download/Chenoot-arm64.dmg)
   - **Intel or AMD (x64)**:
     [Chenoot-x64.dmg](https://github.com/drabhikroy/chenoot/releases/latest/download/Chenoot-x64.dmg)
2. Open the downloaded `.dmg`.
3. Drag Chenoot to the **Applications** folder.
4. Open Chenoot from **Applications**.

### Windows

1. Download [Chenoot-Setup.exe](https://github.com/drabhikroy/chenoot/releases/latest/download/Chenoot-Setup.exe).
2. Run the installer. It installs for the current user and lets you choose the
   location.
3. Open Chenoot from the Start menu.

### Linux

Run `uname -m` if you are unsure which to take. It prints `x86_64` or `aarch64`.

On x86_64, the AppImage is the simplest route:

1. Download
   [Chenoot-x86_64.AppImage](https://github.com/drabhikroy/chenoot/releases/latest/download/Chenoot-x86_64.AppImage).
2. Make it executable with `chmod +x Chenoot-x86_64.AppImage`.
3. Run it directly. No installation step is required.

On aarch64, or if the AppImage does not start, take the archive instead:

1. Download
   [Chenoot-arm64.tar.gz](https://github.com/drabhikroy/chenoot/releases/latest/download/Chenoot-arm64.tar.gz)
   or
   [Chenoot-x64.tar.gz](https://github.com/drabhikroy/chenoot/releases/latest/download/Chenoot-x64.tar.gz).
2. Unpack it with `tar -xzf`, using whichever file you downloaded. It creates a
   folder named for the architecture.
3. Give the sandbox helper the ownership it requires, replacing the folder name
   with the one you have:

   ```bash
   sudo chown root:root Chenoot-arm64/chrome-sandbox
   sudo chmod 4755 Chenoot-arm64/chrome-sandbox
   ```

   An archive cannot record file ownership, so this arrives owned by you rather
   than by root. Chromium refuses to start without it, and running with the
   sandbox turned off instead is worse than the two commands.
4. Run the `chenoot` program inside the folder.

Install Ollama yourself before opening Chenoot on Linux. The setup screen can
download and manage Ollama on macOS and Windows, but Ollama publishes no Linux
build on the release endpoint Chenoot downloads from, so that route is not
offered there. The [Ollama site](https://ollama.com/download) has the Linux
instructions. Once Ollama is running, the first option in Setup finds it.

Building and tagging a release is described in `RELEASING.md`.

## Using Chenoot

Chenoot automatically saves every completed run in the application's data
folder for the current user. You can open the archive from **Library** in the
navigation bar.

Opening a saved run restores the full results view, the audit trail, and all
export options. You can return to an older run and export it again later.

Chenoot also keeps runs that stop before completion. For example, if a run stops
during Step 5, the saved record still contains Steps 1 through 4. That partial
record can help explain where the problem occurred.

The time estimate on the input screen comes from previous runs on the same
computer. Run time depends on the model, the hardware, the number of dimensions
created in Step 1, and the number of items that need revision. Those values are
not known before a run starts. After the first completed run, Chenoot uses the
median rate recorded on that computer and states that basis in the estimate.

## Local model

Chenoot runs on a local model by default, so this setup is required rather
than optional. A remote provider is available as an alternative and is
described at the end of this section.

Chenoot needs Ollama, a language model for generating and reviewing items, and
an embedding model for text comparisons. You can set these up inside Chenoot or
manage them yourself outside the application.

### Recommended: set up inside Chenoot

For most users, the in-app setup is the simplest option.

1. Open Chenoot and go to **Setup**.
2. If you already run Ollama, choose **Use this Ollama** when Chenoot finds it.
   If it runs on a port of your own, type the address. Otherwise use the local
   setup option to download and install it.
3. Choose a generation model from the options Chenoot shows for your machine and download it.
4. Choose an embedding model from the options Chenoot shows for your machine and download it.
5. When both steps are done, Setup shows a check in the bar and a button into
   the Workspace.

This approach keeps the initial setup in one place and does not require Terminal
commands.

### Manual setup

If you prefer to manage Ollama yourself, install
[Ollama](https://ollama.com), make sure it is running, then pull a generation
model and an embedding model. Setup finds it at the usual address and lists
the models you have pulled, so nothing is downloaded twice. For example:

```bash
ollama pull qwen2.5:7b-instruct
ollama pull nomic-embed-text
```

### Using a separate critique model

A separate critique model is optional but recommended. You can download one
from inside Chenoot or install it manually. For example:

```bash
ollama pull granite3.3:2b
```

Using the same model to write and review an item can cause the review to repeat
the assumptions behind the original item. A different model gives the critique
and revision steps another source of judgment. It requires one additional model
download and, in Chenoot's testing, catches more problems.

### Remote API mode

Remote API mode is off by default. It is the one mode in which Chenoot sends
survey content outside your computer.

When you turn it on, Chenoot sends the construct, population, purpose, and every
generated item to the provider you select. Settings displays a prominent
warning before you use this mode.

Chenoot supports Anthropic and OpenAI. It can also connect to a gateway that
uses the OpenAI chat completions format through the endpoint setting.

For structured output, Chenoot requests a tool call from Anthropic and uses
OpenAI's response-format option. This asks the provider to return data in the
format Chenoot expects rather than relying only on instructions written in the
prompt.

If a provider reports a rate limit, Chenoot waits and tries again. When the
provider supplies a `retry-after` value, Chenoot uses that value.

Anthropic does not provide an embeddings endpoint. When Anthropic is selected,
the Step 6 redundancy check does not run. The coverage check still runs, and the
audit trail records that the redundancy check was skipped.

## Accessibility

- Five color vision settings: standard, deuteranopia, protanopia, tritanopia,
  and monochromacy. Each set meets WCAG 2.2 AA contrast, and each state also
  carries its own shape and label, so meaning never depends on color alone
- Hovering or focusing a setting previews it before it is chosen
- Dark and light display modes
- Animation is suppressed when the system asks for reduced motion
- Visible focus outlines on every interactive element
- Labels and roles for screen readers, with live regions on the running
  pipeline so progress is announced

## How it works

Chenoot does more than generate survey items. It records why decisions were
made so you can review them later. Each audit entry identifies the basis for the
decision.

- **Measured** means Chenoot calculated something directly from the text. Examples
  include a Flesch-Kincaid grade level or cosine similarity. The same calculation
  can be repeated.
- **Model judgment** means the language model assessed an item against a stated
  criterion, such as whether the wording leads the respondent. The audit trail
  records the text and criterion used for that judgment.
- **Unverified recall** means the model supplied information from its own memory
  without a source that Chenoot can check. Scale names, authors, and years in
  this category may be invented by the model, so Chenoot marks them wherever
  they appear.

This last category is why literature grounding is off by default.

### Response scale selection

The model chooses the type of response scale that fits the construct and records
why it selected that type. It does not write the response labels itself.

Response labels come from a balanced catalog. This avoids common model errors,
such as returning six labels when seven were requested or placing the midpoint
off center. Chenoot treats balanced labels as a fixed lookup rather than a model
judgment.

## For developers

The sections below describe the code, tests, packaging process, and platform
details for people working on Chenoot itself.

### Project layout

```text
electron-builder.config.cjs
                     Portable DMG configuration for installer file placement.
src/main/            Main process. Renderer code does not reach this directly.
  backends/          The backend interface and its implementations.
  pipeline/          Pipeline steps, the orchestrator, and the audit trail.
    rubric/          The measured part of the Step 4 rubric.
  prompts/           One prompt template per step, separate from step logic.
src/renderer/        Sandboxed interface with no Node access.
  tokens/            Palettes plus spacing, type, and motion scales.
standards/           Writing rules and the checks that apply them.
test/                Unit tests, standards checks, and palette checks.
design/              Visual direction sketches. Not part of the build.
```

### Dependencies

Chenoot keeps its runtime dependencies small.

Electron provides the desktop application shell. The MIT-licensed `docx` library
creates Word documents. Writing `.docx` files directly would require Chenoot to
maintain its own ZIP packaging and Word-compatible XML generation, so the
application uses a maintained library instead.

The renderer bundles React. Chenoot does not fetch interface assets or
additional runtime libraries from the network. Network communication occurs
only when you choose a feature that needs it, such as downloading an Ollama
model or using Remote API mode.

### Running from source

```bash
npm install
npm start
```

`npm start` builds the renderer bundle and starts Electron.

For interface development, run the renderer bundler in watch mode in one
terminal and Electron in another:

```bash
npm run watch:renderer
npx electron .
```

### Tests and standards gates

Run the main test command with:

```bash
npm test
```

This runs Chenoot's standards gate before the unit tests. The standards gate is
a custom set of project checks rather than a general-purpose linter.

It checks every source file for the project's writing rules, including the
banned word list and related word forms, em and en dashes, contractions, and a
minimum level of explanatory comments.

It also checks all four color-vision palettes against WCAG 2.2 AA contrast
thresholds and a perceptual separation threshold under the matching dichromat
simulation.

These checks run again before packaging. A package is not produced when the
source fails them.

Run the standards gate by itself with:

```bash
npm run standards
```

#### Contract tests

`test/contracts.test.js` checks that options shown in the interface have working
code behind them.

It compares:

- channels called by the preload code with the handlers registered for them
- backends listed in Settings with the modules that implement them
- export formats offered on the results screen with the writers that create
  those files
- capabilities declared by each backend with the methods implemented by that
  backend
- step labels in the renderer with the pipeline registry

This test exists because three defects reached otherwise working builds during
development. One Settings option referred to a backend module that had not been
written. One download button called a method that did not exist. One Word export
failed by design. All three were found by reading the code rather than by a test
failure. Contract tests turn that kind of mismatch into an automatic failure.

Run them with:

```bash
npm run contracts
```

#### Launch and screen checks

Two checks start the assembled application instead of only reading or testing
individual pieces of code.

`npm run smoke` starts Electron, watches its output for twelve seconds, and
fails when the renderer reports a fault. This check was added after a build
opened to a blank window while the earlier check still reported success. The
renderer error appeared as a `CONSOLE` line that the old check did not inspect.

`npm run screens` goes further. It connects through the Electron DevTools
protocol, opens every destination in the application shell, opens each dialog,
and checks that readable content appears. It also drags all eight resize handles
on two dialogs and measures which edges move.

The screen check exists because many parts of Chenoot appear only after a
click. A problem that occurs only when a dialog opens cannot be found by a check
that never opens it. Two dialog defects survived a passing smoke check before
this test was added.

The resize measurement checks behavior that code inspection alone did not
reveal. Because the panel is centered by its backdrop, changing its width once
caused both sides to move when only one side should have moved. Measuring the
edges catches that problem directly.

Run these checks with:

```bash
npm run smoke
npm run screens
npm run verify    # standards, tests, smoke check, and screen check
```

`npm run screens` sets `CHENOOT_FORCE_SUPPORTED`, the application's only
environment hook. The managed Ollama installation option exists on macOS and
Windows but not Linux. Without the hook, the test could not open the download
notice on Linux. The hook changes which button appears and nothing else.

#### Application icon

`npm run build:icon` rebuilds `build/icon.png` from `scripts/build-icon.js`.

The icon is three rows of five radio buttons with one chosen in each row. Its
shape is described in coordinates instead of being stored only as a separate
binary source, so it can be adjusted by editing a number. The application mark
in the navigation bar keeps flat cells in the same three rows and the same
pattern of answers, since rings merge below about eighteen pixels. The icon is
rebuilt before packaging.

#### Disk image background

`npm run build:dmg-background` rebuilds `build/dmg-background.png` and
`build/dmg-background@2x.png` from `scripts/build-dmg-background.js`. It needs
a display and is not part of packaging, so run it after changing the wording or
the layout and commit both files. electron-builder combines the two into one
image so Finder shows the sharper one on Retina displays. The hand-lettered
note beside the drag arrow is set in Caveat, kept with its license in
`scripts/fonts` and used only by this script.

### Building distributable packages

Use the platform commands below:

```bash
npm run dist:linux    # .AppImage
npm run dist:win      # .exe, NSIS installer
npm run dist:mac      # .dmg and .zip, arm64 and x64. Needs macOS.
npm run dist:mac:zip  # .zip only. Can be built from any host.
npm run dist          # macOS .dmg and .zip, arm64 and x64
```

Output is written to `dist/`. The `dist/` directory contains generated release
files and is not committed to the repository. Release files belong on the
GitHub Releases page.

The build hosts have platform limits.

A `.dmg` can be created only on macOS because it depends on `hdiutil`. On other
systems, the macOS target must be a `.zip` of the application bundle, which is
what `dist:mac:zip` creates.

A Windows `.exe` can be built on Linux or macOS only when Wine is installed. An
`.AppImage` can be built on Linux without additional packaging software.

A single computer that creates all three installer formats therefore needs to
be a Mac with Wine installed.

The macOS build produces:

- `Chenoot-arm64.dmg` for Apple Silicon Macs
- `Chenoot-x64.dmg` for Intel Macs
- matching `.zip` files when that target is requested

The disk image window shows a picture 820 by 587 points in size. Chenoot and
an Applications shortcut sit together in one region with the drag arrow
between them, three numbered steps run beneath (drag to Applications, open
Chenoot, eject the disk), and an Installation Help file sits in the lower right
corner.
Finder shows a window that has a background picture in its light appearance
even in Dark Mode, with black labels, so the one design serves both. The help file covers the question macOS asks the
first time a downloaded app is opened, what to do if a download arrives
damaged, and which disk image fits which kind of Mac.

### Code signing and verification

The macOS build is signed with a Developer ID Application certificate and
notarized by Apple. electron-builder finds the certificate in Keychain Access
automatically, so nothing in the build configuration names one directly.

Notarization runs through `scripts/notarize.js`, an electron-builder
`afterSign` hook, and `scripts/notarize-dmgs.js`, which notarizes each DMG.
Both take their credentials from `scripts/notary-credentials.js`, which
accepts any one of three sets from the environment, in the order
electron-builder itself uses.

- An Apple ID: `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, and `APPLE_TEAM_ID`.
- An App Store Connect API key: `APPLE_API_KEY` (the path to the `.p8`
  file), `APPLE_API_KEY_ID`, and `APPLE_API_ISSUER`. GitHub Actions uses this
  one, since a change to the Apple ID password revokes every app-specific
  password but leaves an API key working.
- A notarytool profile saved in the Keychain with
  `xcrun notarytool store-credentials`: `APPLE_KEYCHAIN_PROFILE`, set to the
  profile's name. This is the easiest way to notarize a build on your own Mac.

When none is complete, the hooks print why and return, so `dist:linux`,
`dist:win`, and a macOS build made without notarization credentials on hand
all continue to work.

To confirm a built copy is signed and notarized:

```bash
codesign --verify --deep --strict --verbose=4 "/Applications/Chenoot.app"
spctl --assess --type execute --verbose=4 "/Applications/Chenoot.app"
```

The second command should report `accepted` and `source=Notarized Developer
ID`.

Public releases are built and notarized on GitHub Actions
(`.github/workflows/build-macos.yml`), triggered manually from the Actions
tab or with `gh workflow run build-macos.yml`. The certificate and Apple
credentials are stored as encrypted repository secrets (`CSC_LINK`,
`CSC_KEY_PASSWORD`, `APPLE_API_KEY_P8` holding the text of the `.p8` file,
`APPLE_API_KEY_ID`, and `APPLE_API_ISSUER`) and never touch the local machine
that triggers the run. The release workflow writes the key to a file on the
runner for that run only.
Building locally with `npm run dist:mac` works the same way in principle,
but depends on the local network actually being able to reach Apple's
notary service and timestamp authority, and some networks block one or
both.

A `.zip` built with `dist:mac:zip` on a host other than macOS cannot be
signed during that build, since codesign only runs on macOS. Chenoot includes
a preparation script for signing such a bundle locally instead:

```bash
./prepare-macos.sh Chenoot.app
```

That produces an ad hoc signature, enough to run the bundle on the machine
that signs it, but not Developer ID signing or notarization. Do not run
`codesign --deep` manually in its place. Chenoot contains nested frameworks
and helper applications, so signing only the outer application can leave the
bundle in an invalid state; the script works from the nested components
outward.

Running from source avoids the downloaded-app quarantine step, since the
Electron binary installed by npm comes from the Electron package rather than
from a Chenoot download:

```bash
npm install
npm start
```

This method requires Node.js.

An unverified Windows build may trigger a blue **Windows protected your PC**
SmartScreen panel. Choose **More info**, then **Run anyway**.

Mark the Linux AppImage as executable before starting it:

```bash
chmod +x Chenoot-*.AppImage
./Chenoot-*.AppImage
```

For Windows code signing, add the appropriate signing credentials to the
build configuration.

## Releases

The direct download links in this README depend on exact artifact names. The
`artifactName` settings in the build configuration control those names. If an
artifact name changes, its direct download link must be updated too.

Release preparation is documented in `RELEASING.md`. Version-specific public
notes are stored in files such as `docs/RELEASE-NOTES-1.0.0.md`.

## Credits and background

Chenoot takes its name from ṯnwt, an ancient Egyptian term used for a census or
a reckoning of people. The name reflects the application's focus on building
instruments for collecting information about people while keeping a record of
how each instrument was produced.

## License

[PolyForm Noncommercial License 1.0.0](LICENSE). The full text is also at
<https://polyformproject.org/licenses/noncommercial/1.0.0>.

Personal use, personal study, hobby projects, teaching, academic research, and
use by charitable, educational, nonprofit, public research, public health, and
government organizations are permitted. Commercial use is not permitted without
a separate license.

Required notice: © 2026 Abhik Roy.

Lexend, Fraunces, and Spline Sans Mono are used under the SIL Open Font
License. See `src/renderer/fonts/OFL.txt`.
