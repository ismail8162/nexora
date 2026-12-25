# NEXORA

All-in-one file conversion app: PDF, image, spreadsheet, document and utility tools that run **entirely on your device**. Files are never uploaded anywhere.

The same app runs on the web and on Android.

## Tools (59)

**PDF:** Image to PDF, JPG to PDF, PNG to PDF, Merge PDF, Split PDF, Rotate PDF, Delete pages, Extract pages, Reorder pages, Add watermark (text or image), Add page numbers, PDF to JPG, PDF to PNG, Extract text, PDF metadata viewer, Extract images from PDF, Compress PDF, PDF to Word, PDF to Excel, PDF to PowerPoint, Repair PDF, Protect PDF (256-bit AES password), Unlock PDF (with the password), OCR PDF (makes scans searchable)

**Image:** JPG to PNG, PNG to JPG, JPG to WEBP, PNG to WEBP, WEBP to JPG, WEBP to PNG, Image format converter (JPG, PNG, WEBP, BMP), Image compressor, Image resizer, Image cropper, Image rotator / flip, Images to GIF (still or animated), Image to text (OCR)

**Excel & spreadsheet:** XLSX to CSV, CSV to XLSX, XLS to XLSX, Excel to PDF, CSV to PDF, Excel to JSON, JSON to Excel, XLSX to HTML

**Word & document:** DOCX to TXT, TXT to DOCX, TXT to PDF, DOCX to RTF, RTF to DOCX, ODT to DOCX, HTML to PDF

**Utilities:** Word counter, Text extractor (PDF, DOCX, XLSX, PPTX, ODT, RTF, HTML and more), Document metadata viewer, File size checker, File format detector, ZIP creator, ZIP extractor

OCR uses Tesseract (tesseract.js 7.0.0, Apache-2.0) with English and Urdu data in `app/vendor/ocr/` (the language files are gzip files named `*.traineddata.gz.bin`, because the APK packer unpacks and renames files ending in `.gz`); it runs in a worker on the device and is loaded only when an OCR tool is used. The single-file build (`web/index.html`) leaves the OCR tools out, because the engine is about 8 MB. PDF passwords: Protect PDF writes standard 256-bit AES encryption; Unlock PDF reads RC4 (40/128-bit), AES-128 and AES-256 locks when the password is given. Tests are in `test/` (`reg.js`, `p3a.js`–`p3c.js`, and `verify.js` with regression checks for the 4.9 fixes; open the app with `?test`, load `/__test/harness.js`, then a test file; `node test/make-locked.js` makes the locked sample PDFs with Node's own crypto).

Several output files can be downloaded together as one ZIP. Every tool page has a short how-to guide and FAQ, and the app includes About, Privacy Policy, Contact and Help & FAQ pages.

Settings has an Appearance option: System (default, follows the device), Light or Dark.

The website can be installed as an app (Install button on the home page, or the browser's Install option) and then works without internet; `app/sw.js` is the service worker and `app/manifest.webmanifest` the app manifest. Every tool also has its own page (for example `/nexora/merge-pdf/`) and `sitemap.xml` lists them all; `build-pages.js` makes these when GitHub Pages deploys. The big libraries (pdf-lib, PDF.js, fflate, SheetJS) load just after the page appears, so it opens faster.

## Optional account

People can sign up and log in with email and password, but every tool works without an account and the app never asks for one on start. Accounts use Firebase Authentication on the free Spark plan (project `nexora-4578c`); the web config is in `app/firebase-config.js` (these values are public by design). Only Firebase Auth is loaded, no Analytics. Tools marked as favourites (and the theme) are saved on the device and, when logged in, in one Cloud Firestore document per user, `users/{uid}`, readable and writable only by that user. In the Android app the INTERNET permission exists only for this: the WebView blocks every request except `identitytoolkit.googleapis.com`, `securetoken.googleapis.com` and `firestore.googleapis.com`, so files can never leave the phone.

## Use it

- **Web:** open the GitHub Pages link of this repository.
- **Offline, one file:** `web/index.html` is the whole app in a single file. Open it in Chrome straight from disk.
- **Android:** download `NEXORA.apk` from Releases and install it (Android 7.0 or newer). A newer APK installs over the old one and keeps your settings.

## Project layout

| Path | What it is |
|---|---|
| `app/` | The NEXORA web app (shared by web and Android); `app/guides.js` holds the tool guides |
| `web/index.html` | Single-file build of `app/`, made by `node build-web.js` |
| `src/`, `res/`, `AndroidManifest.xml` | Android shell: a WebView that serves `app/` from the APK, plus file picker, save, share and theme bars |
| `build.ps1` | Builds the APK without Gradle (JDK 17 + Android SDK build-tools 34) |
| `design/brand.js` | Logo and icon geometry; writes the Android drawables |
| `serve.js`, `test/` | Local test server and test helpers |
| `legacy-native/` | Old native Android screens (version 2.0), kept for reference, not built |

The APK signing key is kept out of this repository on purpose.

## Third-party components

- [pdf-lib](https://github.com/Hopding/pdf-lib) (MIT)
- [PDF.js](https://github.com/mozilla/pdf.js) (Apache 2.0)
- [fflate](https://github.com/101arrowz/fflate) (MIT)
- [SheetJS Community Edition](https://sheetjs.com) 0.20.3 (Apache 2.0)
- Fonts [Inter](https://github.com/rsms/inter) and [Space Grotesk](https://github.com/floriankarsten/space-grotesk) (SIL Open Font License 1.1)
