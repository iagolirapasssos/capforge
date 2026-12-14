# CapForge

**Compile web apps to Android (APK, AAB) and iOS (IPA) from plain JavaScript.**
No Android Studio, no Xcode, no SDKs to download and no build server to run: CapForge uses
[Capacitor](https://capacitorjs.com) for the native shell and **GitHub Actions** as the build machine.
Your code (in the browser or in Node.js) talks straight to the GitHub API.

```
your web app ──► CapForge (JS) ──► GitHub repo + Actions ──► .apk  .aab  .ipa
```

- 🟢 Zero dependencies, one ES module, works in browsers and Node 18+
- 📦 Android **APK** and **AAB** (release or debug), iOS **IPA** (signed or unsigned)
- 🔑 Uses your own signing keys from repository secrets, or temporary keys for testing
- 🚀 Optional **GitHub Release** with direct download links
- 🧪 [Playground](docs/index.html): pick a folder in the browser and press **Compile**
- 💸 Free: public repositories get free GitHub Actions minutes, including macOS for iOS

## How it works

1. CapForge creates (or reuses) a repository in your account and uploads your web project in one commit,
   together with the build workflow `.github/workflows/capforge-build.yml`.
2. It starts the workflow. On an Ubuntu runner it installs Capacitor, runs `npm run build` when your
   project has one, adds the Android platform and builds with Gradle. On a macOS runner it does the same
   for iOS with `xcodebuild`.
3. CapForge follows the run, and returns the artifacts and, if you asked, a GitHub Release with the files.

Your project can be plain HTML/CSS/JS (an `index.html` at the root) or any framework
(React, Vue, Svelte, Angular, Vite...) with a `build` script. The web folder is detected
automatically (`dist`, `build`, `www`, `public`, `out` or the root), or set `webDir`.

## Quick start (browser)

```html
<script type="module">
  import { CapForge } from 'https://cdn.jsdelivr.net/gh/iagolirapasssos/capforge@main/src/capforge.js';

  const cf = new CapForge({ token: 'ghp_your_token', repo: 'my-first-app' });

  const result = await cf.compile(
    { 'index.html': '<h1>Hello native world</h1>' },
    {
      appName: 'My First App',
      appId: 'com.example.myfirstapp',
      platforms: ['android', 'ios'],
      androidFormats: ['apk', 'aab'],
      releaseTag: 'v1.0.0',
      onProgress: (p) => console.log(p.stage, p.jobs?.map((j) => `${j.name}: ${j.conclusion || j.status}`)),
    }
  );

  console.log(result.success, result.release?.files); // [{ name, size, url }]
</script>
```

To send a whole folder chosen by the user:

```js
const input = document.querySelector('input[type=file][webkitdirectory]');
const files = await CapForge.filesFromFileList(input.files);
await cf.compile(files, { appName: 'My App', appId: 'com.example.app', replace: true });
```

## Quick start (Node.js)

```js
import { CapForge } from './src/capforge.js';

const cf = new CapForge({ token: process.env.GITHUB_TOKEN, repo: 'my-app-build' });
const files = await CapForge.filesFromDirectory('./my-web-app');
const result = await cf.compile(files, { appName: 'My App', appId: 'com.example.app', platforms: ['android'] });

// In Node you can also download the artifact zips directly
for (const a of result.artifacts) {
  const zip = await cf.downloadArtifact(a.id);
  (await import('node:fs')).writeFileSync(`${a.name}.zip`, Buffer.from(zip));
}
```

## MIT App Inventor projects (native APK and AAB)

CapForge can also compile an [MIT App Inventor](https://appinventor.mit.edu) project (`.aia`)
into a **native** Android app, with the App Inventor build server running on GitHub Actions.
No App Inventor build server of your own is needed.

```js
const cf = new CapForge({ token: 'ghp_your_token', repo: 'my-ai-app' });
const aia = document.querySelector('input[type=file]').files[0]; // MyApp.aia
const result = await cf.compileAppInventor(aia, { formats: ['apk', 'aab'], releaseTag: 'v1' });
console.log(result.success, result.release?.files);
```

- The build server comes from the release [`ai-buildserver`](https://github.com/iagolirapasssos/capforge/releases/tag/ai-buildserver),
  built from [appinventor-sources](https://github.com/iagolirapasssos/appinventor-sources) by
  `.github/workflows/appinventor-buildserver.yml`.
- **Signing:** an App Inventor build zip that holds `android.keystore` is signed with it, and the
  repository is then always created private. You can also store a keystore as the secret
  `ANDROID_KEYSTORE_BASE64` (password `android`, as in App Inventor). Without one, each build gets a new key,
  and an installed app can not be updated with it.
- iOS (IPA) for App Inventor projects is not available yet.

## The GitHub token

The token is only used to call `api.github.com`.

- **Classic token:** scopes `repo` and `workflow` ([create one](https://github.com/settings/tokens/new?scopes=repo,workflow&description=CapForge)).
- **Fine-grained token:** repository permissions **Administration** (only to create the repo),
  **Contents**, **Actions** and **Workflows** set to *Read and write*.

Never ship a token inside a public app. CapForge is meant for tools you run yourself
(an IDE, an admin page, a CLI script) where the user types their own token.

## API

| Method | What it does |
| --- | --- |
| `new CapForge({ token, repo, owner?, branch?, apiBase? })` | Create a client. `owner` defaults to the token's user. |
| `compile(files, options)` | Everything in one call: repo → upload → build → wait → results. |
| `ensureRepo({ private? })` | Create the repository if it does not exist. |
| `pushFiles(files, { replace?, message?, onProgress? })` | Upload files in a single commit (also writes the workflow). |
| `installWorkflow()` | Only add or update the build workflow. |
| `build(options)` | Start a build, returns `{ buildId, run }`. |
| `waitForRun(runId, { onProgress?, interval? })` | Poll until the run completes. |
| `getJobs(runId)`, `getJobLog(jobId)` | Job status and plain-text logs. |
| `listArtifacts(runId)` | Artifacts with a `page_url` to download them in the browser. |
| `downloadArtifact(id)` | Download an artifact zip (Node; browsers block it with CORS). |
| `getRelease(tag)` | Release files with direct `url`s. |
| `cancelRun(runId)` | Cancel a build. |
| `CapForge.filesFromFileList(fileList)` | Files from `<input webkitdirectory>` or drag & drop. |
| `CapForge.filesFromDirectory(path)` | Files from disk (Node). |

`files` can be an object `{ 'path/file.js': content }` or an array `[{ path, content }]`,
where `content` is a string, `Uint8Array`, `ArrayBuffer`, `Blob` or `File`.

### Build options

| Option | Default | Notes |
| --- | --- | --- |
| `platforms` | `['android','ios']` | |
| `androidFormats` | `['apk','aab']` | |
| `buildType` | `'release'` | or `'debug'` |
| `appId` / `appName` | from `capacitor.config.json` | required when the project has no Capacitor config |
| `projectDir` | `'.'` | web project folder inside the repo |
| `webDir` | auto | folder with the built web app |
| `capacitorVersion` | `'latest'` | any npm version or tag |
| `releaseTag` | none | publish a GitHub Release with the binaries |
| `private` *(compile only)* | `false` | visibility of a new repository |
| `replace` *(compile only)* | `false` | replace the whole repository content |

## Signing

Add these as **repository secrets** (Settings → Secrets and variables → Actions) of the build repository.
Encode files with `base64 -w0 file` (Linux) or `base64 -i file` (macOS).

**Android** (without them, release files are signed with a temporary key, good for testing only):

| Secret | |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | your `.jks` / `.keystore` in base64 |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | key alias |
| `ANDROID_KEY_PASSWORD` | key password (defaults to the keystore password) |

**iOS** (without them, you get an unsigned `.ipa` that must be re-signed before installing):

| Secret | |
| --- | --- |
| `IOS_CERTIFICATE_P12_BASE64` | distribution certificate `.p12` in base64 |
| `IOS_CERTIFICATE_PASSWORD` | `.p12` password |
| `IOS_PROVISIONING_PROFILE_BASE64` | `.mobileprovision` in base64 |
| `IOS_TEAM_ID` | Apple Developer Team ID |
| `IOS_EXPORT_METHOD` | optional: `app-store-connect` (default), `release-testing`, `debugging`, `enterprise` |
| `IOS_CODE_SIGN_IDENTITY` | optional, default `iPhone Distribution` |

An Apple Developer account is still required by Apple to install on devices or publish to the App Store.

## App icons and splash

Put `resources/icon.png` (1024×1024) and optionally `resources/splash.png` in your project.
CapForge runs `@capacitor/assets` to generate every size.

## Limits worth knowing

- **Cost:** GitHub Actions is free for public repositories. Private repositories use your monthly
  free minutes, and macOS minutes count 10× (see GitHub's billing page).
- **Time:** a first Android build takes about 4–8 minutes, iOS about 8–15 minutes.
- **Browser downloads:** GitHub does not allow artifact zips to be fetched by browser JavaScript
  (CORS). Use `releaseTag` for direct links, or open `artifact.page_url` while signed in to GitHub.
- **Native plugins:** add Capacitor plugins to your `package.json` dependencies; `cap sync` installs them.

## Development

```bash
npm run sync   # embed workflow/capforge-build.yml into src/workflow.js and copy the lib to docs/
```

This repository builds `examples/hello-app` with the same workflow: open the **Actions** tab →
**CapForge Build** → *Run workflow* and set `project_dir` to `examples/hello-app`.

## Credits

Inspired by [Capacitor](https://github.com/ionic-team/capacitor) (MIT), which does the native work
inside the build. CapForge is not affiliated with Ionic or GitHub.

## License

[MIT](LICENSE) © Francisco Iago Lira Passos
