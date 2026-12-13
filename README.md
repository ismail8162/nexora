# NEXORA

All-in-one file conversion app: PDF and image tools that run **entirely on your device**. Files are never uploaded anywhere.

The same app runs on the web and on Android.

## Tools (26)

**PDF:** Image to PDF, JPG to PDF, PNG to PDF, Merge PDF, Split PDF, Rotate PDF, Delete pages, Extract pages, Reorder pages, Add watermark (text or image), Add page numbers, PDF to JPG, PDF to PNG, Extract text, PDF metadata viewer

**Image:** JPG to PNG, PNG to JPG, JPG to WEBP, PNG to WEBP, WEBP to JPG, WEBP to PNG, Image format converter (JPG, PNG, WEBP, BMP), Image compressor, Image resizer, Image cropper, Image rotator / flip

Several output files can be downloaded together as one ZIP.

## Use it

- **Web:** open the GitHub Pages link of this repository.
- **Offline, one file:** `web/index.html` is the whole app in a single file. Open it in Chrome straight from disk.
- **Android:** download `NEXORA.apk` from Releases and install it (Android 7.0 or newer). A newer APK installs over the old one and keeps your settings.

## Project layout

| Path | What it is |
|---|---|
| `app/` | The NEXORA web app (shared by web and Android) |
| `web/index.html` | Single-file build of `app/`, made by `node build-web.js` |
| `src/`, `res/`, `AndroidManifest.xml` | Android shell: a WebView that serves `app/` offline, plus file picker, save, share |
| `build.ps1` | Builds the APK without Gradle (JDK 17 + Android SDK build-tools 34) |
| `design/brand.js` | Logo and icon geometry; writes the Android drawables |
| `serve.js`, `test/` | Local test server and test helpers |
| `legacy-native/` | Old native Android screens (version 2.0), kept for reference, not built |

The APK signing key is kept out of this repository on purpose.

## Third-party components

- [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT)
- [PDF.js](https://github.com/mozilla/pdf.js) (Apache 2.0)
- [fflate](https://github.com/101arrowz/fflate) (MIT)
- Fonts [Inter](https://github.com/rsms/inter) and [Space Grotesk](https://github.com/floriankarsten/space-grotesk) (SIL Open Font License 1.1)
